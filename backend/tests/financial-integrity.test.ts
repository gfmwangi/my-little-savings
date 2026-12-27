import assert from "node:assert/strict";
import test from "node:test";

type LedgerTransaction = {
  type: "deposit" | "withdrawal" | "reversal";
  amountMinorUnits: bigint;
  reversedTransactionType?: "deposit" | "withdrawal";
};

function overallBalance(transactions: LedgerTransaction[]): bigint {
  return transactions.reduce((balance, transaction) => {
    if (transaction.type === "deposit") return balance + transaction.amountMinorUnits;
    if (transaction.type === "withdrawal") return balance - transaction.amountMinorUnits;
    if (transaction.reversedTransactionType === "deposit") {
      return balance - transaction.amountMinorUnits;
    }
    if (transaction.reversedTransactionType === "withdrawal") {
      return balance + transaction.amountMinorUnits;
    }
    return balance;
  }, 0n);
}

function allocationBalance(
  transactions: LedgerTransaction[],
  allocations: Array<{ transactionIndex: number; goalId: string | null; amountMinorUnits: bigint }>,
  goalId: string | null,
): bigint {
  return allocations.reduce((balance, allocation) => {
    if (allocation.goalId !== goalId) return balance;
    const transaction = transactions[allocation.transactionIndex];
    if (!transaction) return balance;

    if (transaction.type === "deposit") return balance + allocation.amountMinorUnits;
    if (transaction.type === "withdrawal") return balance - allocation.amountMinorUnits;
    if (transaction.reversedTransactionType === "deposit") {
      return balance - allocation.amountMinorUnits;
    }
    if (transaction.reversedTransactionType === "withdrawal") {
      return balance + allocation.amountMinorUnits;
    }
    return balance;
  }, 0n);
}

test("deposit and withdrawal allocations reconcile to the overall balance", () => {
  const transactions: LedgerTransaction[] = [
    { type: "deposit", amountMinorUnits: 1500n },
    { type: "withdrawal", amountMinorUnits: 600n },
  ];
  const allocations = [
    { transactionIndex: 0, goalId: "goal-a", amountMinorUnits: 500n },
    { transactionIndex: 0, goalId: null, amountMinorUnits: 1000n },
    { transactionIndex: 1, goalId: "goal-a", amountMinorUnits: 600n },
  ];

  assert.equal(overallBalance(transactions), 900n);
  assert.equal(allocationBalance(transactions, allocations, "goal-a"), -100n);
  assert.equal(allocationBalance(transactions, allocations, null), 1000n);
});

test("allocation totals must equal transaction amounts", () => {
  const transactionAmount = 1000n;
  const allocations = [400n, 600n];
  assert.equal(allocations.reduce((total, amount) => total + amount, 0n), transactionAmount);

  const incorrectAllocations = [400n, 500n];
  assert.notEqual(incorrectAllocations.reduce((total, amount) => total + amount, 0n), transactionAmount);
});

test("full reversals reverse deposits and withdrawals", () => {
  const transactions: LedgerTransaction[] = [
    { type: "deposit", amountMinorUnits: 1000n },
    { type: "reversal", amountMinorUnits: 1000n, reversedTransactionType: "deposit" },
  ];
  assert.equal(overallBalance(transactions), 0n);

  const withdrawal: LedgerTransaction[] = [
    { type: "deposit", amountMinorUnits: 1000n },
    { type: "withdrawal", amountMinorUnits: 400n },
    { type: "reversal", amountMinorUnits: 400n, reversedTransactionType: "withdrawal" },
  ];
  assert.equal(overallBalance(withdrawal), 1000n);
});
