#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/9f62419011ea2a2b2679db1c803d47e22a39aad3a0b4eb939a847c5fcb1c81f1/contract';
import endContract from '../../snapshots/9f62419011ea2a2b2679db1c803d47e22a39aad3a0b4eb939a847c5fcb1c81f1/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  lit,
  primaryKey,
  rawSql,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createSchema({ schema: 'public' }),
      this.createTable({
        schema: 'public',
        table: 'goal_allocations',
        columns: [
          col('allocatedMinorUnits', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('goalId', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('transactionId', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'goal_allocation_positive_amount_e0effb8a',
            sql`"allocatedMinorUnits" > 0`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'savings_goals',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('ownerId', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('status', 'text', {
            notNull: true,
            default: lit('active'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('targetAmount', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('targetDate', 'date', { codecRef: { codecId: 'pg/date-string@1' } }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression('savings_goal_positive_target_51e54b7f', sql`"targetAmount" > 0`),
          checkExpression(
            'savings_goals_status_check_98161d82',
            sql`"status" IN ('active', 'completed', 'archived')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'savings_transactions',
        columns: [
          col('amountMinorUnits', 'int8', { notNull: true, codecRef: { codecId: 'pg/int8@1' } }),
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('description', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('ownerId', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('reversedTransactionId', 'uuid', { codecRef: { codecId: 'pg/uuid@1' } }),
          col('type', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'savings_transaction_positive_amount_b58837b3',
            sql`"amountMinorUnits" > 0`,
          ),
          checkExpression(
            'savings_transactions_type_check_82778b21',
            sql`"type" IN ('deposit', 'withdrawal', 'reversal', 'adjustment')`,
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'users',
        columns: [
          col('createdAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('email', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'uuid', { notNull: true, codecRef: { codecId: 'pg/uuid@1' } }),
          col('passwordHash', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('updatedAt', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('username', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addUnique({
        schema: 'public',
        table: 'users',
        constraint: 'users_email_key',
        columns: ['email'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'users',
        constraint: 'users_username_key',
        columns: ['username'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'goal_allocations',
        index: 'goal_allocation_goal_8733343e',
        columns: ['goalId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'goal_allocations',
        index: 'goal_allocation_transaction_d3180832',
        columns: ['transactionId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'savings_goals',
        index: 'savings_goal_owner_status_616923ce',
        columns: ['ownerId', 'status'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'savings_goals',
        index: 'savings_goals_ownerId_idx_e2d0c1ef',
        columns: ['ownerId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'savings_transactions',
        index: 'savings_transaction_owner_created_ffd2310a',
        columns: ['ownerId', 'createdAt'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'savings_transactions',
        index: 'savings_transaction_reversal_a551ec81',
        columns: ['reversedTransactionId'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'savings_transactions',
        index: 'savings_transactions_ownerId_idx_e2d0c1ef',
        columns: ['ownerId'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'goal_allocations',
        foreignKey: {
          name: 'goal_allocations_goalId_fkey',
          columns: ['goalId'],
          references: { schema: 'public', table: 'savings_goals', columns: ['id'] },
          onDelete: 'setNull',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'goal_allocations',
        foreignKey: {
          name: 'goal_allocations_transactionId_fkey',
          columns: ['transactionId'],
          references: { schema: 'public', table: 'savings_transactions', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'savings_goals',
        foreignKey: {
          name: 'savings_goals_ownerId_fkey',
          columns: ['ownerId'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'savings_transactions',
        foreignKey: {
          name: 'savings_transactions_reversedTransactionId_fkey',
          columns: ['reversedTransactionId'],
          references: { schema: 'public', table: 'savings_transactions', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'savings_transactions',
        foreignKey: {
          name: 'savings_transactions_ownerId_fkey',
          columns: ['ownerId'],
          references: { schema: 'public', table: 'users', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'goal_allocations' }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'savings_goals' }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'savings_transactions' }),
      this.enableRowLevelSecurity({ schema: 'public', table: 'users' }),
      this.createRlsPolicy({
        schema: 'public',
        table: 'goal_allocations',
        policy: {
          naming: { kind: 'wire', prefix: 'allocation_owner_read', hash: 'eeb2e9c7' },
          tableName: 'goal_allocations',
          namespaceId: 'public',
          operation: 'select',
          roles: ['app_user'],
          using: sql`
        EXISTS (
            SELECT 1
            FROM "savings_transactions" transaction
            WHERE transaction."id" = "transactionId"
              AND transaction."ownerId" = current_setting('app.user_id', true)::uuid
          )
      `,
          permissive: true,
        },
      }),
      this.createRlsPolicy({
        schema: 'public',
        table: 'goal_allocations',
        policy: {
          naming: { kind: 'wire', prefix: 'allocation_owner_write', hash: '292a7f38' },
          tableName: 'goal_allocations',
          namespaceId: 'public',
          operation: 'insert',
          roles: ['app_user'],
          withCheck: sql`
        EXISTS (
            SELECT 1
            FROM "savings_transactions" transaction
            WHERE transaction."id" = "transactionId"
              AND transaction."ownerId" = current_setting('app.user_id', true)::uuid
          ) AND (
            "goalId" IS NULL
            OR EXISTS (
              SELECT 1
              FROM "savings_goals" goal
              WHERE goal."id" = "goalId"
                AND goal."ownerId" = current_setting('app.user_id', true)::uuid
            )
          )
      `,
          permissive: true,
        },
      }),
      this.createRlsPolicy({
        schema: 'public',
        table: 'savings_goals',
        policy: {
          naming: { kind: 'wire', prefix: 'goal_owner_read', hash: '3c9cd01d' },
          tableName: 'savings_goals',
          namespaceId: 'public',
          operation: 'select',
          roles: ['app_user'],
          using: sql`"ownerId" = current_setting('app.user_id', true)::uuid`,
          permissive: true,
        },
      }),
      this.createRlsPolicy({
        schema: 'public',
        table: 'savings_goals',
        policy: {
          naming: { kind: 'wire', prefix: 'goal_owner_update', hash: 'a10f2b68' },
          tableName: 'savings_goals',
          namespaceId: 'public',
          operation: 'update',
          roles: ['app_user'],
          using: sql`"ownerId" = current_setting('app.user_id', true)::uuid`,
          withCheck: sql`"ownerId" = current_setting('app.user_id', true)::uuid`,
          permissive: true,
        },
      }),
      this.createRlsPolicy({
        schema: 'public',
        table: 'savings_goals',
        policy: {
          naming: { kind: 'wire', prefix: 'goal_owner_write', hash: 'd0d8b7a2' },
          tableName: 'savings_goals',
          namespaceId: 'public',
          operation: 'insert',
          roles: ['app_user'],
          withCheck: sql`"ownerId" = current_setting('app.user_id', true)::uuid`,
          permissive: true,
        },
      }),
      this.createRlsPolicy({
        schema: 'public',
        table: 'savings_transactions',
        policy: {
          naming: { kind: 'wire', prefix: 'transaction_owner_read', hash: '3c9cd01d' },
          tableName: 'savings_transactions',
          namespaceId: 'public',
          operation: 'select',
          roles: ['app_user'],
          using: sql`"ownerId" = current_setting('app.user_id', true)::uuid`,
          permissive: true,
        },
      }),
      this.createRlsPolicy({
        schema: 'public',
        table: 'savings_transactions',
        policy: {
          naming: { kind: 'wire', prefix: 'transaction_owner_write', hash: 'd0d8b7a2' },
          tableName: 'savings_transactions',
          namespaceId: 'public',
          operation: 'insert',
          roles: ['app_user'],
          withCheck: sql`"ownerId" = current_setting('app.user_id', true)::uuid`,
          permissive: true,
        },
      }),
      this.createRlsPolicy({
        schema: 'public',
        table: 'users',
        policy: {
          naming: { kind: 'wire', prefix: 'user_self_read', hash: '8e01b281' },
          tableName: 'users',
          namespaceId: 'public',
          operation: 'select',
          roles: ['app_user'],
          using: sql`"id" = current_setting('app.user_id', true)::uuid`,
          permissive: true,
        },
      }),
      this.createRlsPolicy({
        schema: 'public',
        table: 'users',
        policy: {
          naming: { kind: 'wire', prefix: 'user_self_update', hash: 'ac9d166f' },
          tableName: 'users',
          namespaceId: 'public',
          operation: 'update',
          roles: ['app_user'],
          using: sql`"id" = current_setting('app.user_id', true)::uuid`,
          withCheck: sql`"id" = current_setting('app.user_id', true)::uuid`,
          permissive: true,
        },
      }),
      this.createRlsPolicy({
        schema: 'public',
        table: 'users',
        policy: {
          naming: { kind: 'wire', prefix: 'user_self_write', hash: 'efc4c098' },
          tableName: 'users',
          namespaceId: 'public',
          operation: 'insert',
          roles: ['app_user'],
          withCheck: sql`"id" = current_setting('app.user_id', true)::uuid`,
          permissive: true,
        },
      }),
      rawSql({
        id: 'financial_integrity.role_and_grants',
        label: 'Configure application role and scoped financial grants',
        operationClass: 'additive',
        target: { id: 'postgres' },
        precheck: [],
        execute: [
          {
            description: 'enable RLS on financial tables',
            sql: `ALTER TABLE "public"."users" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."savings_goals" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."savings_transactions" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "public"."goal_allocations" ENABLE ROW LEVEL SECURITY;`,
          },
          {
            description: 'grant scoped app_user privileges',
            sql: `GRANT USAGE ON SCHEMA "public" TO app_user;
REVOKE ALL ON TABLE "public"."users", "public"."savings_goals", "public"."savings_transactions", "public"."goal_allocations" FROM app_user;
GRANT SELECT, INSERT, UPDATE ON TABLE "public"."users" TO app_user;
GRANT SELECT, INSERT, UPDATE ON TABLE "public"."savings_goals" TO app_user;
GRANT SELECT, INSERT ON TABLE "public"."savings_transactions" TO app_user;
GRANT SELECT, INSERT ON TABLE "public"."goal_allocations" TO app_user;`,
          },
        ],
        postcheck: [{
          description: 'application role exists',
          sql: `SELECT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'app_user')`,
        }],
      }),
      rawSql({
        id: 'financial_integrity.reversal_uniqueness',
        label: 'Prevent duplicate reversals',
        operationClass: 'additive',
        target: { id: 'postgres' },
        precheck: [],
        execute: [{
          description: 'create unique reversal index',
          sql: `DROP INDEX IF EXISTS "public"."savings_transactions_one_reversal_per_original";
CREATE UNIQUE INDEX "savings_transactions_one_reversal_per_original"
ON "public"."savings_transactions" ("reversedTransactionId")
WHERE "reversedTransactionId" IS NOT NULL`,
        }],
        postcheck: [{
          description: 'unique reversal index exists',
          sql: `SELECT EXISTS (SELECT 1 FROM pg_indexes WHERE schemaname = 'public' AND tablename = 'savings_transactions' AND indexname = 'savings_transactions_one_reversal_per_original')`,
        }],
      }),
      rawSql({
        id: 'financial_integrity.immutability',
        label: 'Make transactions and allocations immutable',
        operationClass: 'additive',
        target: { id: 'postgres' },
        precheck: [],
        execute: [
          {
            description: 'create immutable history function',
            sql: `CREATE OR REPLACE FUNCTION "public"."prevent_financial_history_mutation"()
RETURNS trigger
LANGUAGE plpgsql
AS $immutable$
BEGIN
  RAISE EXCEPTION 'Financial history is immutable; insert a compensating transaction instead'
    USING ERRCODE = '55000';
END
$immutable$;
REVOKE ALL ON FUNCTION "public"."prevent_financial_history_mutation"() FROM PUBLIC;`,
          },
          {
            description: 'block transaction updates and deletes',
            sql: `DROP TRIGGER IF EXISTS "savings_transactions_immutable_update" ON "public"."savings_transactions";
DROP TRIGGER IF EXISTS "savings_transactions_immutable_delete" ON "public"."savings_transactions";
CREATE TRIGGER "savings_transactions_immutable_update" BEFORE UPDATE ON "public"."savings_transactions" FOR EACH ROW EXECUTE FUNCTION "public"."prevent_financial_history_mutation"();
CREATE TRIGGER "savings_transactions_immutable_delete" BEFORE DELETE ON "public"."savings_transactions" FOR EACH ROW EXECUTE FUNCTION "public"."prevent_financial_history_mutation"();`,
          },
          {
            description: 'block allocation updates and deletes',
            sql: `DROP TRIGGER IF EXISTS "goal_allocations_immutable_update" ON "public"."goal_allocations";
DROP TRIGGER IF EXISTS "goal_allocations_immutable_delete" ON "public"."goal_allocations";
CREATE TRIGGER "goal_allocations_immutable_update" BEFORE UPDATE ON "public"."goal_allocations" FOR EACH ROW EXECUTE FUNCTION "public"."prevent_financial_history_mutation"();
CREATE TRIGGER "goal_allocations_immutable_delete" BEFORE DELETE ON "public"."goal_allocations" FOR EACH ROW EXECUTE FUNCTION "public"."prevent_financial_history_mutation"();`,
          },
        ],
        postcheck: [{
          description: 'four immutability triggers exist',
          sql: `SELECT (SELECT count(*) FROM pg_trigger WHERE not tgisinternal AND tgname IN ('savings_transactions_immutable_update','savings_transactions_immutable_delete','goal_allocations_immutable_update','goal_allocations_immutable_delete')) = 4`,
        }],
      }),
      rawSql({
        id: 'financial_integrity.transaction_validation',
        label: 'Validate transaction inserts and reversal relationships',
        operationClass: 'additive',
        target: { id: 'postgres' },
        precheck: [],
        execute: [{
          description: 'create transaction insert validator',
          sql: `CREATE OR REPLACE FUNCTION "public"."validate_savings_transaction_insert"()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $validation$
DECLARE original_record "public"."savings_transactions"%ROWTYPE;
BEGIN
  IF NEW."type" = 'adjustment' THEN
    RAISE EXCEPTION 'Adjustment transactions are not enabled; use deposit, withdrawal, or reversal';
  END IF;
  PERFORM 1 FROM "public"."users" WHERE "id" = NEW."ownerId" FOR UPDATE;
  IF NEW."type" = 'reversal' THEN
    IF NEW."reversedTransactionId" IS NULL THEN RAISE EXCEPTION 'A reversal must reference the original transaction'; END IF;
    IF NEW."reversedTransactionId" = NEW."id" THEN RAISE EXCEPTION 'A transaction cannot reverse itself'; END IF;
    SELECT * INTO original_record FROM "public"."savings_transactions" WHERE "id" = NEW."reversedTransactionId";
    IF NOT FOUND THEN RAISE EXCEPTION 'Reversed transaction does not exist'; END IF;
    IF original_record."ownerId" <> NEW."ownerId" THEN RAISE EXCEPTION 'A reversal must belong to the original transaction owner'; END IF;
    IF original_record."type" NOT IN ('deposit', 'withdrawal') THEN RAISE EXCEPTION 'Only deposits and withdrawals may be reversed'; END IF;
    IF original_record."amountMinorUnits" <> NEW."amountMinorUnits" THEN RAISE EXCEPTION 'A reversal must fully reverse the original transaction amount'; END IF;
  ELSE
    IF NEW."reversedTransactionId" IS NOT NULL THEN RAISE EXCEPTION 'Only reversal transactions may reference a reversed transaction'; END IF;
  END IF;
  RETURN NEW;
END
$validation$;
REVOKE ALL ON FUNCTION "public"."validate_savings_transaction_insert"() FROM PUBLIC;
REVOKE ALL ON FUNCTION "public"."validate_savings_transaction_insert"() FROM app_user;
DROP TRIGGER IF EXISTS "savings_transactions_validate_insert" ON "public"."savings_transactions";
CREATE TRIGGER "savings_transactions_validate_insert"
BEFORE INSERT ON "public"."savings_transactions"
FOR EACH ROW EXECUTE FUNCTION "public"."validate_savings_transaction_insert"();`,
        }],
        postcheck: [{
          description: 'transaction insert validator trigger exists',
          sql: `SELECT EXISTS (SELECT 1 FROM pg_trigger WHERE not tgisinternal AND tgname = 'savings_transactions_validate_insert')`,
        }],
      }),
      rawSql({
        id: 'financial_integrity.allocation_validation',
        label: 'Validate allocation ownership and positive amounts',
        operationClass: 'additive',
        target: { id: 'postgres' },
        precheck: [],
        execute: [{
          description: 'create allocation insert validator',
          sql: `CREATE OR REPLACE FUNCTION "public"."validate_goal_allocation_insert"()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $allocation$
DECLARE transaction_owner uuid; goal_owner uuid;
BEGIN
  IF NEW."allocatedMinorUnits" <= 0 THEN RAISE EXCEPTION 'Allocation amounts must be positive'; END IF;
  SELECT "ownerId" INTO transaction_owner FROM "public"."savings_transactions" WHERE "id" = NEW."transactionId";
  IF NOT FOUND THEN RAISE EXCEPTION 'Allocation references a missing transaction'; END IF;
  IF NEW."goalId" IS NOT NULL THEN
    SELECT "ownerId" INTO goal_owner FROM "public"."savings_goals" WHERE "id" = NEW."goalId";
    IF NOT FOUND THEN RAISE EXCEPTION 'Allocation references a missing goal'; END IF;
    IF goal_owner <> transaction_owner THEN RAISE EXCEPTION 'Allocation goal and transaction owners must agree'; END IF;
  END IF;
  PERFORM 1 FROM "public"."users" WHERE "id" = transaction_owner FOR UPDATE;
  RETURN NEW;
END
$allocation$;
REVOKE ALL ON FUNCTION "public"."validate_goal_allocation_insert"() FROM PUBLIC;
REVOKE ALL ON FUNCTION "public"."validate_goal_allocation_insert"() FROM app_user;
DROP TRIGGER IF EXISTS "goal_allocations_validate_insert" ON "public"."goal_allocations";
CREATE TRIGGER "goal_allocations_validate_insert"
BEFORE INSERT ON "public"."goal_allocations"
FOR EACH ROW EXECUTE FUNCTION "public"."validate_goal_allocation_insert"();`,
        }],
        postcheck: [{
          description: 'allocation insert validator trigger exists',
          sql: `SELECT EXISTS (SELECT 1 FROM pg_trigger WHERE not tgisinternal AND tgname = 'goal_allocations_validate_insert')`,
        }],
      }),
      rawSql({
        id: 'financial_integrity.reconciliation',
        label: 'Reconcile allocations and enforce balances atomically',
        operationClass: 'additive',
        target: { id: 'postgres' },
        precheck: [],
        execute: [{
          description: 'create deferred reconciliation trigger',
          sql: `CREATE OR REPLACE FUNCTION "public"."reconcile_savings_transaction"()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $reconcile$
DECLARE
  tx "public"."savings_transactions"%ROWTYPE;
  original "public"."savings_transactions"%ROWTYPE;
  allocated_total bigint;
  overall_balance bigint;
  goal_balance bigint;
  unallocated_balance bigint;
  allocation_row record;
BEGIN
  IF TG_TABLE_NAME = 'savings_transactions' THEN
    SELECT * INTO tx FROM "public"."savings_transactions" WHERE "id" = NEW."id";
  ELSE
    SELECT t.* INTO tx FROM "public"."savings_transactions" t
    WHERE t."id" = COALESCE(NEW."transactionId", OLD."transactionId");
  END IF;
  IF NOT FOUND THEN RETURN NULL; END IF;

  PERFORM 1 FROM "public"."users" WHERE "id" = tx."ownerId" FOR UPDATE;
  IF tx."type" = 'adjustment' THEN RAISE EXCEPTION 'Adjustment transactions are not enabled'; END IF;

  SELECT COALESCE(sum("allocatedMinorUnits"), 0) INTO allocated_total
  FROM "public"."goal_allocations" WHERE "transactionId" = tx."id";
  IF allocated_total <> tx."amountMinorUnits" THEN
    RAISE EXCEPTION 'Allocation total % does not equal transaction amount %', allocated_total, tx."amountMinorUnits";
  END IF;

  IF EXISTS (
    SELECT 1 FROM "public"."goal_allocations" ga
    LEFT JOIN "public"."savings_goals" sg ON sg."id" = ga."goalId"
    WHERE ga."transactionId" = tx."id"
      AND (ga."goalId" IS NOT NULL AND sg."ownerId" <> tx."ownerId")
  ) THEN RAISE EXCEPTION 'Transaction, goal, and allocation owners must agree'; END IF;

  IF tx."type" = 'reversal' THEN
    SELECT * INTO original FROM "public"."savings_transactions" WHERE "id" = tx."reversedTransactionId";
    IF original."ownerId" <> tx."ownerId" OR original."type" NOT IN ('deposit','withdrawal') OR original."amountMinorUnits" <> tx."amountMinorUnits" THEN
      RAISE EXCEPTION 'Invalid reversal transaction';
    END IF;
    IF EXISTS (
      (SELECT "goalId", sum("allocatedMinorUnits") FROM "public"."goal_allocations" WHERE "transactionId" = original."id" GROUP BY "goalId")
      EXCEPT
      (SELECT "goalId", sum("allocatedMinorUnits") FROM "public"."goal_allocations" WHERE "transactionId" = tx."id" GROUP BY "goalId")
    ) OR EXISTS (
      (SELECT "goalId", sum("allocatedMinorUnits") FROM "public"."goal_allocations" WHERE "transactionId" = tx."id" GROUP BY "goalId")
      EXCEPT
      (SELECT "goalId", sum("allocatedMinorUnits") FROM "public"."goal_allocations" WHERE "transactionId" = original."id" GROUP BY "goalId")
    ) THEN RAISE EXCEPTION 'A reversal must mirror the original transaction allocations'; END IF;
  END IF;

  SELECT COALESCE(sum(CASE st."type"
    WHEN 'deposit' THEN st."amountMinorUnits"
    WHEN 'withdrawal' THEN -st."amountMinorUnits"
    WHEN 'reversal' THEN CASE reversed."type" WHEN 'deposit' THEN -st."amountMinorUnits" WHEN 'withdrawal' THEN st."amountMinorUnits" ELSE 0 END
    ELSE 0 END), 0)
  INTO overall_balance
  FROM "public"."savings_transactions" st
  LEFT JOIN "public"."savings_transactions" reversed ON reversed."id" = st."reversedTransactionId"
  WHERE st."ownerId" = tx."ownerId";
  IF overall_balance < 0 THEN RAISE EXCEPTION 'Withdrawal would exceed overall available savings'; END IF;

  IF tx."type" = 'withdrawal' THEN
    FOR allocation_row IN
      SELECT "goalId", sum("allocatedMinorUnits") AS amount
      FROM "public"."goal_allocations" WHERE "transactionId" = tx."id" GROUP BY "goalId"
    LOOP
      IF allocation_row."goalId" IS NULL THEN
        SELECT COALESCE(sum(CASE st."type"
          WHEN 'deposit' THEN ga."allocatedMinorUnits"
          WHEN 'withdrawal' THEN -ga."allocatedMinorUnits"
          WHEN 'reversal' THEN CASE reversed."type" WHEN 'deposit' THEN -ga."allocatedMinorUnits" WHEN 'withdrawal' THEN ga."allocatedMinorUnits" ELSE 0 END
          ELSE 0 END), 0)
        INTO unallocated_balance
        FROM "public"."savings_transactions" st
        JOIN "public"."goal_allocations" ga ON ga."transactionId" = st."id"
        LEFT JOIN "public"."savings_transactions" reversed ON reversed."id" = st."reversedTransactionId"
        WHERE st."ownerId" = tx."ownerId" AND ga."goalId" IS NULL;
        IF unallocated_balance < 0 THEN RAISE EXCEPTION 'Withdrawal would exceed available unallocated savings'; END IF;
      ELSE
        SELECT COALESCE(sum(CASE st."type"
          WHEN 'deposit' THEN ga."allocatedMinorUnits"
          WHEN 'withdrawal' THEN -ga."allocatedMinorUnits"
          WHEN 'reversal' THEN CASE reversed."type" WHEN 'deposit' THEN -ga."allocatedMinorUnits" WHEN 'withdrawal' THEN ga."allocatedMinorUnits" ELSE 0 END
          ELSE 0 END), 0)
        INTO goal_balance
        FROM "public"."savings_transactions" st
        JOIN "public"."goal_allocations" ga ON ga."transactionId" = st."id"
        LEFT JOIN "public"."savings_transactions" reversed ON reversed."id" = st."reversedTransactionId"
        WHERE st."ownerId" = tx."ownerId" AND ga."goalId" = allocation_row."goalId";
        IF goal_balance < 0 THEN RAISE EXCEPTION 'Withdrawal would exceed available savings for the goal'; END IF;
      END IF;
    END LOOP;
  END IF;
  RETURN NULL;
END
$reconcile$;
REVOKE ALL ON FUNCTION "public"."reconcile_savings_transaction"() FROM PUBLIC;
REVOKE ALL ON FUNCTION "public"."reconcile_savings_transaction"() FROM app_user;
DROP TRIGGER IF EXISTS "savings_transactions_reconcile_insert" ON "public"."savings_transactions";
DROP TRIGGER IF EXISTS "goal_allocations_reconcile_change" ON "public"."goal_allocations";
CREATE CONSTRAINT TRIGGER "savings_transactions_reconcile_insert"
AFTER INSERT OR UPDATE ON "public"."savings_transactions"
DEFERRABLE INITIALLY DEFERRED
FOR EACH ROW EXECUTE FUNCTION "public"."reconcile_savings_transaction"();
CREATE CONSTRAINT TRIGGER "goal_allocations_reconcile_change"
AFTER INSERT OR UPDATE OR DELETE ON "public"."goal_allocations"
DEFERRABLE INITIALLY DEFERRED
FOR EACH ROW EXECUTE FUNCTION "public"."reconcile_savings_transaction"();`,
        }],
        postcheck: [{
          description: 'deferred reconciliation triggers exist',
          sql: `SELECT (SELECT count(*) FROM pg_trigger WHERE not tgisinternal AND tgname IN ('savings_transactions_reconcile_insert','goal_allocations_reconcile_change')) = 2`,
        }],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
