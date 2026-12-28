# PostgreSQL Integration Test Setup

Do not run the setup or migration commands until explicitly approved.

## Required safeguards

- Database name: `my_little_savings_test`
- Host: `localhost`, `127.0.0.1`, or `::1`
- Integration tests require `ALLOW_FINANCIAL_INTEGRITY_TESTS=1`
- `TEST_DATABASE_URL` must point only to `my_little_savings_test`
- Use a disposable role and database, never development or production credentials

## Setup commands requiring approval

PowerShell, run as an authorized local PostgreSQL administrator:

```powershell
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -h localhost -p 5432 -U postgres -d postgres -c "CREATE ROLE my_little_savings_test_owner LOGIN PASSWORD 'replace-with-a-local-secret';"
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -h localhost -p 5432 -U postgres -d postgres -c "CREATE ROLE app_user NOLOGIN;"
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -h localhost -p 5432 -U postgres -d postgres -c "GRANT app_user TO my_little_savings_test_owner;"
& "C:\Program Files\PostgreSQL\18\bin\createdb.exe" -h localhost -p 5432 -U postgres -O my_little_savings_test_owner my_little_savings_test
```

Copy `.env.test.example` to `.env.test`, replace the secret, and keep `.env.test` untracked. The test runner does not load `.env.test` automatically.

## Migration command requiring approval

The migration package creates the dedicated database schema and financial integrity objects:

```powershell
npm run prisma:emit
npx prisma migration check --config backend/prisma.config.ts
npx prisma db migrate --config backend/prisma.config.ts --db "postgresql://my_little_savings_test_owner:secret@localhost:5432/my_little_savings_test"
```

Do not add `--db` when this migration is being applied to a development or production database.

## Integration test command requiring approval

```powershell
$env:TEST_DATABASE_URL="postgresql://my_little_savings_test_owner:secret@localhost:5432/my_little_savings_test"
$env:ALLOW_FINANCIAL_INTEGRITY_TESTS="1"
npm run test:integration
Remove-Item Env:TEST_DATABASE_URL, Env:ALLOW_FINANCIAL_INTEGRITY_TESTS
```

## Cleanup command requiring approval

```powershell
& "C:\Program Files\PostgreSQL\18\bin\dropdb.exe" -h localhost -p 5432 -U postgres my_little_savings_test
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -h localhost -p 5432 -U postgres -d postgres -c "DROP ROLE app_user;"
& "C:\Program Files\PostgreSQL\18\bin\psql.exe" -h localhost -p 5432 -U postgres -d postgres -c "DROP ROLE my_little_savings_test_owner;"
```
