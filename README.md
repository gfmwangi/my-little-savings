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

## Project structure

- `frontend/` contains the React application, Vite configuration, and browser assets.
- `backend/` contains the Express application, environment configuration, health route, middleware, and TypeScript configuration.
- `prisma/` is reserved for a later phase. No database schema or migrations are included in Phase 1.

Authentication, database access, and savings functionality are intentionally outside this foundation phase.