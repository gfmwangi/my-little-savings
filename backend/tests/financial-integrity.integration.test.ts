import assert from "node:assert/strict";
import test, { after, type TestContext } from "node:test";
import { randomUUID } from "node:crypto";
import pg from "pg";

const { Pool } = pg;
const integrationUrl = process.env.TEST_DATABASE_URL;
const optIn = process.env.ALLOW_FINANCIAL_INTEGRITY_TESTS === "1";

function validateTestDatabaseUrl(value: string | undefined): void {
  if (!value) throw new Error("TEST_DATABASE_URL is required when integration opt-in is enabled");

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error("TEST_DATABASE_URL must be a valid PostgreSQL URL");
  }

  const localHosts = new Set(["localhost", "127.0.0.1", "::1"]);
  if (!localHosts.has(url.hostname) || url.pathname !== "/my_little_savings_test") {
    throw new Error("TEST_DATABASE_URL must target local database my_little_savings_test");
  }
  if (url.protocol !== "postgresql:" && url.protocol !== "postgres:") {
    throw new Error("TEST_DATABASE_URL must use a PostgreSQL URL scheme");
  }
}

if (optIn) validateTestDatabaseUrl(integrationUrl);
const integrationEnabled = optIn && integrationUrl !== undefined;

function integrationTest(name: string, run: (context: TestContext) => Promise<void>) {
  test(name, { skip: !integrationEnabled && "Set TEST_DATABASE_URL and ALLOW_FINANCIAL_INTEGRITY_TESTS=1 to run PostgreSQL integration tests" }, run);
}

const pool = integrationUrl
  ? new Pool({ connectionString: integrationUrl, max: 4 })
  : undefined;

after(async () => {
  await pool?.end();
});

async function withRollback<T>(run: (client: pg.PoolClient) => Promise<T>): Promise<T> {
  if (!pool) throw new Error("Integration database is not configured");
  const client = await pool.connect();
  await client.query("BEGIN");
  try {
    const result = await run(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

async function insertUser(client: pg.PoolClient, label: string) {
  const id = randomUUID();
  const now = new Date();
  await client.query(
    `INSERT INTO "users" ("id", "email", "username", "passwordHash", "createdAt", "updatedAt")
     VALUES ($1, $2, $3, 'test-hash', $4, $4)`,
    [id, `${label}-${id}@example.test`, `${label}-${id}`, now],
  );
  return id;
}

async function insertGoal(client: pg.PoolClient, ownerId: string, name: string) {
  const id = randomUUID();
  const now = new Date();
  await client.query(
    `INSERT INTO "savings_goals" ("id", "ownerId", "name", "targetAmount", "status", "createdAt", "updatedAt")
     VALUES ($1, $2, $3, 100000, 'active', $4, $4)`,
    [id, ownerId, name, now],
  );
  return id;
}

async function insertTransaction(
  client: pg.PoolClient,
  ownerId: string,
  type: "deposit" | "withdrawal" | "reversal",
  amount: bigint,
  reversedTransactionId?: string,
) {
  const id = randomUUID();
  await client.query(
    `INSERT INTO "savings_transactions" ("id", "ownerId", "type", "amountMinorUnits", "reversedTransactionId", "createdAt")
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [id, ownerId, type, amount.toString(), reversedTransactionId ?? null, new Date()],
  );
  return id;
}

async function insertAllocation(
  client: pg.PoolClient,
  transactionId: string,
  amount: bigint,
  goalId: string | null,
) {
  await client.query(
    `INSERT INTO "goal_allocations" ("id", "transactionId", "goalId", "allocatedMinorUnits", "createdAt")
     VALUES ($1, $2, $3, $4, $5)`,
    [randomUUID(), transactionId, goalId, amount.toString(), new Date()],
  );
}

integrationTest("correct allocation totals are accepted", async () => {
  await withRollback(async (client) => {
    const ownerId = await insertUser(client, "correct");
    const transactionId = await insertTransaction(client, ownerId, "deposit", 1000n);
    await insertAllocation(client, transactionId, 600n, null);
    await insertAllocation(client, transactionId, 400n, null);
  });
});

integrationTest("incorrect allocation totals are rejected", async () => {
  await assert.rejects(withRollback(async (client) => {
    const ownerId = await insertUser(client, "bad-total");
    const transactionId = await insertTransaction(client, ownerId, "deposit", 1000n);
    await insertAllocation(client, transactionId, 600n, null);
  }));
});

integrationTest("cross-user transaction and goal allocations are rejected", async () => {
  await assert.rejects(withRollback(async (client) => {
    const ownerA = await insertUser(client, "owner-a");
    const ownerB = await insertUser(client, "owner-b");
    const goalB = await insertGoal(client, ownerB, "Other owner's goal");
    const transactionId = await insertTransaction(client, ownerA, "deposit", 1000n);
    await insertAllocation(client, transactionId, 1000n, goalB);
  }));
});

integrationTest("withdrawals exceeding overall savings are rejected", async () => {
  await assert.rejects(withRollback(async (client) => {
    const ownerId = await insertUser(client, "overall");
    const depositId = await insertTransaction(client, ownerId, "deposit", 1000n);
    await insertAllocation(client, depositId, 1000n, null);
    const withdrawalId = await insertTransaction(client, ownerId, "withdrawal", 1500n);
    await insertAllocation(client, withdrawalId, 1500n, null);
  }));
});

integrationTest("withdrawals exceeding an individual goal balance are rejected", async () => {
  await assert.rejects(withRollback(async (client) => {
    const ownerId = await insertUser(client, "goal-limit");
    const goalId = await insertGoal(client, ownerId, "Goal");
    const depositId = await insertTransaction(client, ownerId, "deposit", 500n);
    await insertAllocation(client, depositId, 500n, goalId);
    const withdrawalId = await insertTransaction(client, ownerId, "withdrawal", 800n);
    await insertAllocation(client, withdrawalId, 800n, goalId);
  }));
});

integrationTest("withdrawals exceeding unallocated savings are rejected", async () => {
  await assert.rejects(withRollback(async (client) => {
    const ownerId = await insertUser(client, "unallocated-limit");
    const depositId = await insertTransaction(client, ownerId, "deposit", 500n);
    await insertAllocation(client, depositId, 500n, null);
    const withdrawalId = await insertTransaction(client, ownerId, "withdrawal", 600n);
    await insertAllocation(client, withdrawalId, 600n, null);
  }));
});

integrationTest("duplicate reversals are rejected", async () => {
  await assert.rejects(withRollback(async (client) => {
    const ownerId = await insertUser(client, "reverse");
    const depositId = await insertTransaction(client, ownerId, "deposit", 1000n);
    await insertAllocation(client, depositId, 1000n, null);

    const reversalOne = await insertTransaction(client, ownerId, "reversal", 1000n, depositId);
    await insertAllocation(client, reversalOne, 1000n, null);

    const reversalTwo = await insertTransaction(client, ownerId, "reversal", 1000n, depositId);
    await insertAllocation(client, reversalTwo, 1000n, null);
  }));
});

integrationTest("transactions and allocations cannot be updated or deleted", async () => {
  await assert.rejects(withRollback(async (client) => {
    const ownerId = await insertUser(client, "immutable");
    const transactionId = await insertTransaction(client, ownerId, "deposit", 1000n);
    await insertAllocation(client, transactionId, 1000n, null);
    await client.query(`UPDATE "savings_transactions" SET "description" = 'changed' WHERE "id" = $1`, [transactionId]);
  }));

  await assert.rejects(withRollback(async (client) => {
    const ownerId = await insertUser(client, "immutable-delete");
    const transactionId = await insertTransaction(client, ownerId, "deposit", 1000n);
    await insertAllocation(client, transactionId, 1000n, null);
    await client.query(`DELETE FROM "goal_allocations" WHERE "transactionId" = $1`, [transactionId]);
  }));
});

integrationTest("invalid reversal allocations are rejected", async () => {
  await assert.rejects(withRollback(async (client) => {
    const ownerId = await insertUser(client, "bad-reversal-alloc");
    const goalId = await insertGoal(client, ownerId, "Bad reversal goal");
    const depositId = await insertTransaction(client, ownerId, "deposit", 1000n);
    await insertAllocation(client, depositId, 600n, goalId);
    await insertAllocation(client, depositId, 400n, null);

    const reversalId = await insertTransaction(client, ownerId, "reversal", 1000n, depositId);
    await insertAllocation(client, reversalId, 1000n, null);
  }));
});

integrationTest("RLS isolates users from each other's records", async () => {
  await withRollback(async (client) => {
    const ownerA = await insertUser(client, "rls-a");
    const ownerB = await insertUser(client, "rls-b");
    const transactionA = await insertTransaction(client, ownerA, "deposit", 1000n);
    await insertAllocation(client, transactionA, 1000n, null);
    const transactionB = await insertTransaction(client, ownerB, "deposit", 2000n);
    await insertAllocation(client, transactionB, 2000n, null);

    await client.query("SET LOCAL ROLE app_user");
    await client.query("SELECT set_config('app.user_id', $1, true)", [ownerA]);

    const transactions = await client.query(
      `SELECT "ownerId" FROM "savings_transactions" WHERE "ownerId" = $1 OR "ownerId" = $2`,
      [ownerA, ownerB],
    );
    assert.deepEqual(transactions.rows.map((row) => row.ownerId), [ownerA]);
  });
});

integrationTest("failed integrity checks roll back all ledger inserts", async () => {
  await assert.rejects(withRollback(async (client) => {
    const ownerId = await insertUser(client, "rollback");
    const depositId = await insertTransaction(client, ownerId, "deposit", 1000n);
    await insertAllocation(client, depositId, 1000n, null);

    const withdrawalId = await insertTransaction(client, ownerId, "withdrawal", 1500n);
    await insertAllocation(client, withdrawalId, 1500n, null);
  }));

  await withRollback(async (client) => {
    const count = await client.query(
      `SELECT count(*)::int AS count FROM "savings_transactions" WHERE "ownerId" IN
       (SELECT "id" FROM "users" WHERE "email" LIKE 'rollback-%')`,
    );
    assert.equal(count.rows[0].count, 0);
  });
});

integrationTest("concurrent withdrawals cannot spend the same balance", async () => {
  if (!pool) throw new Error("Integration database is not configured");

  const ownerId = await withRollback(async (client) => insertUser(client, "concurrent"));
  await withRollback(async (client) => {
    const depositId = await insertTransaction(client, ownerId, "deposit", 1000n);
    await insertAllocation(client, depositId, 1000n, null);
  });

  const runWithdrawal = async () => {
    const client = await pool.connect();
    await client.query("BEGIN");
    try {
      const withdrawalId = await insertTransaction(client, ownerId, "withdrawal", 600n);
      await insertAllocation(client, withdrawalId, 600n, null);
      await client.query("COMMIT");
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  };

  const results = await Promise.allSettled([runWithdrawal(), runWithdrawal()]);
  assert.equal(results.filter((result) => result.status === "fulfilled").length, 1);
  assert.equal(results.filter((result) => result.status === "rejected").length, 1);
});
