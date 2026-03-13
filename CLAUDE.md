## Code Conventions

- **Functional components only**, named exports only (no default exports)
- **Types over interfaces**, no `any`
- PascalCase for component files, kebab-case for backend modules, camelCase for variables
- Short `//` comments explaining WHY, not WHAT — no JSDoc
- Prefer event handlers over `useEffect` for state updates
- Semicolons, single quotes, trailing commas (Prettier)
- Conventional Commits enforced by commitlint (`feat:`, `fix:`, `refactor:`, etc.)
- Husky pre-commit runs lint-staged; commit-msg runs commitlint

### What not to do

- Don't build for future imaginary requirements.
- Don't add complex error handling or edge cases that probably won't happen.

## Project Structure

- Monorepo managed from the repository root with `pnpm` workspaces.
- `apps/rick-and-morty-frontend`: React + Vite frontend app.
- Frontend source lives in `apps/rick-and-morty-frontend/src` with routing in `src/routes`, GraphQL client queries in `src/graphql`, and shared frontend utilities in `src/lib`.
- `apps/rick-and-morty-backend`: Express + GraphQL backend app.
- Backend source lives in `apps/rick-and-morty-backend/src` with runtime config in `src/config`, schema/types in `src/graphql`, business logic in `src/services`, and database code in `src/db`.
- Database migrations live in `apps/rick-and-morty-backend/src/db/migrations`, seeders in `apps/rick-and-morty-backend/src/db/seeders`, and command scripts in `apps/rick-and-morty-backend/src/scripts`.
- `packages/shared`: shared TypeScript package exported through `packages/shared/src/index.ts` and consumed as `@rick-and-morty/shared`.

## Common Commands

- `pnpm dev`: run frontend and backend together.
- `pnpm build`: build shared, backend, and frontend in that order.
- `pnpm lint`: run linting across all workspaces.
- `pnpm typecheck`: run TypeScript checks across all workspaces.
- `pnpm test`: run tests across all workspaces.
- `pnpm db:up` / `pnpm db:down`: start or stop the local database with Docker Compose.
- `pnpm db:migrate`: run backend database migrations.
- `pnpm db:seed`: seed backend database data.

## Rules from AGENTS.md

- Before writing code, describe the approach and wait for approval. Ask clarifying questions if requirements are ambiguous.
- After writing code, list what could break and suggest tests.
- When fixing a bug, write a reproducing test first, then fix until it passes.
- Every time the user corrects you, add a new rule to both AGENTS.md and CLAUDE.md.
- Match Rick and Morty API enum casing exactly for characters: status uses `Alive`, `Dead`, or `unknown`, and gender uses `Female`, `Male`, `Genderless`, or `unknown`.
- When a user asks to implement a feature, confirm whether the scope is backend-only or end-to-end before limiting the implementation.
