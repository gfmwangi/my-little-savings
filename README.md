# My Little Savings

My Little Savings is a multi-user personal savings management website. This repository contains the Phase 1 project foundation: a React/Vite frontend and an Express API, organized as npm workspaces.

## Requirements

- Node.js 22.12 or later (or Node.js 24 or later)
- npm

## Getting started

From the repository root, install all workspace dependencies:

```powershell
npm install
```

Copy `.env.example` to `.env` in the repository root to configure the backend port. The example uses `3001`, which is also the default.

## Development

Run the frontend and backend together:

```powershell
npm run dev
```

The Vite frontend is available at `http://localhost:5173` and proxies `/api` requests to the backend at `http://localhost:3001`.

Run either workspace by itself:

```powershell
npm run dev:frontend
npm run dev:backend
```

Equivalent workspace-specific commands are `npm run dev --workspace frontend` and `npm run dev --workspace backend`.

## Quality checks

```powershell
npm run typecheck
npm run build
```

The API health check is `GET http://localhost:3001/api/health`; it returns a JSON status response.

## Prisma ORM 8 database foundation

Set `DATABASE_URL` in the repository-root `.env` to a PostgreSQL connection string. The example remains available in `.env.example`.

Generate and validate the offline PostgreSQL contract:

```powershell
npm run prisma:emit
npm run prisma:format
npm run prisma:verify
```

`prisma:verify` requires a live database and is not run as part of the default quality checks. No database migration or schema update is applied by the default setup commands.

## Financial integrity

The contract provides positive amount checks, enum checks, foreign keys, owner indexes, and row-level security. PostgreSQL-specific migration SQL adds the remaining cross-row protections:

- Deferred reconciliation of transaction allocation totals and owner/goal ownership.
- Atomic owner-row locking for overall, goal, and unallocated withdrawal balance checks.
- A partial unique index preventing duplicate full reversals of an original transaction.
- Immutable transaction and allocation update/delete triggers.
- Scoped `app_user` role grants and forced row-level security.

Full reversals must reference an original deposit or withdrawal and mirror its goal/unallocated allocation totals. Adjustment transactions are deliberately rejected until a separate signed-adjustment policy is approved.

Run unit and opt-in PostgreSQL tests:

```powershell
npm test
```

PostgreSQL integration tests are skipped unless both variables are explicitly set:

```powershell
$env:TEST_DATABASE_URL="postgresql://..."
$env:ALLOW_FINANCIAL_INTEGRITY_TESTS="1"
npm run test:integration
```

The integration suite uses transactions and should be run only against an isolated test database named `my_little_savings_test` on localhost. It rejects remote hosts and unrelated database names. It must not be run against development or production data. See [backend/tests/POSTGRES_TEST_SETUP.md](backend/tests/POSTGRES_TEST_SETUP.md) for the exact setup, migration, and cleanup commands requiring approval.

## Project structure

- `frontend/` contains the React application, Vite configuration, and browser assets.
- `backend/` contains the Express application, environment configuration, health route, middleware, and TypeScript configuration.
- `backend/src/prisma/contract.prisma` contains the Phase 2 PostgreSQL data contract.
- `backend/src/prisma/contract.json` and `contract.d.ts` are generated offline by `prisma contract emit`.
- `backend/prisma.config.ts` configures the PostgreSQL contract and migration location.

Authentication, user registration, login, sessions, and savings endpoints are intentionally outside this data-foundation phase.