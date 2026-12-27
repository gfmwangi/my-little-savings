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

## Project structure

- `frontend/` contains the React application, Vite configuration, and browser assets.
- `backend/` contains the Express application, environment configuration, health route, middleware, and TypeScript configuration.
- `backend/src/prisma/contract.prisma` contains the Phase 2 PostgreSQL data contract.
- `backend/src/prisma/contract.json` and `contract.d.ts` are generated offline by `prisma contract emit`.
- `backend/prisma.config.ts` configures the PostgreSQL contract and migration location.

Authentication, user registration, login, sessions, and savings endpoints are intentionally outside this data-foundation phase.