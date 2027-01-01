[FermentOS](../README.md) › [Documentation](README.md)

# Tech stack and development

## Tech stack

- **Frontend**: React 19 + Vite + TypeScript + Tailwind CSS 4, routed with [wouter](https://github.com/molefrog/wouter), data fetching via [TanStack Query](https://tanstack.com/query), UI primitives from [Radix UI](https://www.radix-ui.com/), charts via [Recharts](https://recharts.org/)
- **Backend**: Node.js + Express 5 + TypeScript, scheduled jobs via [node-cron](https://github.com/node-cron/node-cron), SFTP backups via [ssh2-sftp-client](https://github.com/theophilusx/ssh2-sftp-client)
- **Database**: PostgreSQL
- **ORM**: Drizzle ORM, validated with Zod (via drizzle-zod)
- **API contract**: A single [OpenAPI spec](../lib/api-spec/openapi.yaml) is the source of truth for the HTTP API — [orval](https://orval.dev/) generates a typed React Query client and Zod request-validation schemas from it, so the frontend and backend can't drift out of sync
- **Package Manager**: pnpm (monorepo workspace)

---

## Development

```bash
pnpm install

export DATABASE_URL=postgresql://fermentos:fermentos@localhost:5432/fermentos

PORT=8080 pnpm --filter @workspace/api-server run dev   # API on :8080 (builds, then starts)
pnpm --filter @workspace/fermentos run dev              # Vite frontend on :5173, or PORT if set

pnpm run typecheck   # tsc across every workspace package (no ESLint in this repo)
pnpm run test        # vitest, where a package has a test suite
pnpm run build       # typecheck, then build every workspace package

pnpm --filter @workspace/db run push            # apply schema changes (no migration files)
pnpm --filter @workspace/api-spec run codegen   # regenerate the API client after editing openapi.yaml
```

The API server needs both `PORT` and `DATABASE_URL` and does not read `.env` itself. The Vite dev server forwards `/api` requests to the API at `API_PROXY_TARGET` (default `http://localhost:8080`), so open the frontend on its own port.

For realistic data to work against, the [demo stack](install.md#try-the-demo) (`docker compose -f docker-compose.demo.yml up -d --build`) starts a built copy with the sample brewery from `artifacts/api-server/src/lib/demoBrewery.ts`; `FERMENTOS_DEMO=true` seeds it into any empty database, including the dev stack's.

Alternatively, `docker compose -f docker-compose.dev.yml up` starts a full dev stack in one command: Postgres, the schema push, the API on http://localhost:8080 and the frontend with hot reload on http://localhost:23975, against a bind-mounted repo. The API builds once at start, so after an API change run `docker compose -f docker-compose.dev.yml restart app`; after a dependency change, run `up --build -V`.
