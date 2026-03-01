# Reddit-Based Security Analysis

Phase 1 scaffolds the intelligence core described in `PRD.md`.

## Chosen MVP stack

- Frontend: React + Vite + TanStack Query + Zustand
- Backend: Node.js + TypeScript + Express
- Data layer: Prisma ORM
- Phase 1 datastore: SQLite for fast local iteration and ingestion-first development

SQLite is the pragmatic Phase 1 choice in this environment because Docker is not available locally. Prisma keeps the schema portable if the project moves to PostgreSQL later.

## Workspace layout

- `apps/api`: ingestion pipeline, scoring, schemas, and API
- `apps/web`: analyst-facing alert queue and case view

## Getting started

1. Install dependencies with `npm install`.
2. Copy `apps/api/.env.example` to `apps/api/.env`.
3. Run `npm run db:push`.
4. Run `npm run dev`.

## Current status

- foundation scaffold in place
- Phase 1 schema and ingestion pipeline land in the next commits
