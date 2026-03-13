# Rick and Morty Character Browser

A full-stack web application for exploring characters from the Rick and Morty universe. Browse, search, filter, favorite, and add personal notes to characters — all backed by a GraphQL API with PostgreSQL and Redis caching.

## Tech Stack

**Frontend:** React 19, TypeScript, Vite, Apollo Client, Tailwind CSS, React Router 7

**Backend:** Express, GraphQL Yoga, Sequelize ORM, PostgreSQL 16, Redis 7, Zod

**Tooling:** pnpm workspaces, Docker Compose, Husky, commitlint, ESLint, Prettier

## Features

- **Character Search** — real-time name filtering with server-side caching
- **Advanced Filters** — filter by status, gender, species, and origin
- **Favorites** — toggle favorite status on characters
- **Notes** — add personal notes to any character
- **Sorting** — sort characters alphabetically (A-Z)
- **Health Monitoring** — health endpoint with database and cache connection status

## Prerequisites

- [Node.js](https://nodejs.org/) (v18+)
- [pnpm](https://pnpm.io/) (v10.16.0+)
- [Docker](https://www.docker.com/) & Docker Compose

## Getting Started

```bash
# Install dependencies
pnpm install

# Start PostgreSQL and Redis
pnpm db:up

# Run database migrations
pnpm db:migrate

# Seed the database (~826 characters from the Rick and Morty API)
pnpm db:seed

# Start the dev server (frontend + backend)
pnpm dev
```

- **Frontend:** http://localhost:5173
- **GraphQL Playground:** http://localhost:4000/graphql
- **Health Check:** http://localhost:4000/healthz

## Environment Variables

### Backend (`apps/rick-and-morty-backend/.env`)

```env
NODE_ENV=development
PORT=4000
GRAPHQL_PATH=/graphql
DATABASE_URL=postgres://postgres:postgres@localhost:5432/rick_and_morty
REDIS_URL=redis://localhost:6379
CORS_ORIGIN=http://localhost:5173
```

### Frontend (`apps/rick-and-morty-frontend/.env`)

```env
VITE_GRAPHQL_URL=http://localhost:4000/graphql
```

## Common Commands

| Command           | Description                                 |
| ----------------- | ------------------------------------------- |
| `pnpm dev`        | Run frontend and backend together           |
| `pnpm build`      | Build shared, backend, and frontend         |
| `pnpm lint`       | Run ESLint across all workspaces            |
| `pnpm typecheck`  | Run TypeScript checks across all workspaces |
| `pnpm test`       | Run tests across all workspaces             |
| `pnpm db:up`      | Start Docker services (PostgreSQL + Redis)  |
| `pnpm db:down`    | Stop Docker services                        |
| `pnpm db:migrate` | Run database migrations                     |
| `pnpm db:seed`    | Seed database with character data           |

## GraphQL API

The backend exposes a GraphQL API at `/graphql`. It ships with **GraphiQL**, an interactive in-browser IDE that lets you explore the schema, build queries, and test mutations with auto-complete and built-in documentation.

To use it, start the dev server and open [http://localhost:4000/graphql](http://localhost:4000/graphql) in your browser. The docs panel on the right side lists every available query, mutation, type, and argument — no extra setup needed.

### Queries

#### `characters`

Fetch characters with optional filters.

```graphql
query {
  characters(
    filters: {
      name: "Rick"
      status: Alive
      gender: Male
      species: "Human"
      origin: "Earth"
    }
  ) {
    id
    name
    species
    status
    gender
    origin
    image
    isFavorite
    notes {
      id
      content
      createdAt
    }
  }
}
```

**Filter options:**

| Filter    | Type   | Description                                  |
| --------- | ------ | -------------------------------------------- |
| `name`    | String | Case-insensitive substring match             |
| `status`  | Enum   | `Alive`, `Dead`, or `unknown`                |
| `gender`  | Enum   | `Female`, `Male`, `Genderless`, or `unknown` |
| `species` | String | Case-insensitive substring match             |
| `origin`  | String | Case-insensitive substring match             |

#### `health`

Check server, database, and cache status.

```graphql
query {
  health {
    status
    timestamp
    uptimeSeconds
    database
    cache
  }
}
```

### Mutations

#### `toggleCharacterFavorite`

Toggle a character's favorite status.

```graphql
mutation {
  toggleCharacterFavorite(characterId: 1, isFavorite: true) {
    id
    name
    isFavorite
  }
}
```

#### `addCharacterNote`

Add a personal note to a character.

```graphql
mutation {
  addCharacterNote(characterId: 1, content: "Wubba lubba dub dub!") {
    id
    characterId
    content
    createdAt
  }
}
```

## Database ERD

[![ERD Diagram](https://i.postimg.cc/G29rDDsS/image.png)](https://postimg.cc/2bpPRVG4)

## Project Structure

```
rick-and-morty/
├── apps/
│   ├── rick-and-morty-backend/     # Express + GraphQL API
│   │   └── src/
│   │       ├── config/             # Environment validation (Zod)
│   │       ├── db/                 # Models, migrations, seeders
│   │       ├── graphql/            # Schema and type definitions
│   │       ├── middleware/         # Request logging
│   │       └── services/           # Business logic + caching
│   │
│   └── rick-and-morty-frontend/    # React + Vite SPA
│       └── src/
│           ├── components/         # Shared UI components
│           ├── graphql/            # Apollo queries and mutations
│           ├── lib/                # Apollo client setup
│           └── routes/             # Page components
│
├── packages/
│   └── shared/                     # Shared TypeScript types and enums
│
└── docker-compose.yml              # PostgreSQL + Redis
```
