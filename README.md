# Expense Tracker

A personal expense tracking REST API built with TypeScript and Clean Architecture. It records expenses, stores reusable monthly category budgets, raises budget status alerts, and summarizes monthly spending. Student: **Gina Aguirre Mamani**.

## Technologies

Node.js 22.16.0, npm 10.9.2, TypeScript 6.0.3, Express 5.3.0, better-sqlite3 12.11.1, Vitest 5.1.2, Supertest 7.3.2, ESLint 10.16.0, Prettier 3.10.1, Dependency Cruiser 18.9.0, and tsx 4.23.15. The lockfile is authoritative for transitive versions.

## Install and run

```sh
npm ci
npm run dev
```

The service listens on port 3000 by default. Set `PORT` to change it and `DATABASE_PATH` to change the SQLite file (default `expenses.sqlite`). The database is created automatically. Production build and start: `npm run build` then `npm start`.

`better-sqlite3` is pinned to 12.11.1 because the v13 Windows install path can invoke `node-gyp` even when a prebuilt binary is bundled. Version 12.11.1 completed a clean `npm ci` on the project's Windows environment without requiring the missing C++ toolchain. See the upstream [Windows install issue](https://github.com/WiseLibs/better-sqlite3/issues/1503).

## Quality commands

```sh
npm test
npm run test:watch
npm run lint
npm run format
npm run format:check
npm run deps:check
```

## API

Amounts in requests and responses are bolivianos; storage uses integer cents. Categories: `FOOD`, `TRANSPORT`, `HEALTH`, `EDUCATION`, `ENTERTAINMENT`. The expense maximum is Bs 300 and near-limit threshold is 72%.

| Method | Endpoint                                    | Purpose                                                                              |
| ------ | ------------------------------------------- | ------------------------------------------------------------------------------------ |
| GET    | `/api/health`                               | Health and student heading                                                           |
| GET    | `/api/categories`                           | Supported categories                                                                 |
| POST   | `/api/budgets`                              | Set/update `{ "category":"FOOD", "amount":500 }`                                     |
| GET    | `/api/budgets`                              | List budgets                                                                         |
| POST   | `/api/expenses`                             | Add `{ "amount":20, "category":"FOOD", "date":"2026-12-01", "description":"Lunch" }` |
| GET    | `/api/expenses?month=2026-12&category=FOOD` | List monthly expenses                                                                |
| GET    | `/api/summary?month=2026-12`                | Five-category monthly summary                                                        |

Append `?format=text` for a readable text response; JSON is the default. Example:

```sh
curl -X POST http://localhost:3000/api/expenses -H 'Content-Type: application/json' -d '{"amount":20,"category":"FOOD","date":"2026-12-01","description":"Lunch"}'
```

## Architecture

```mermaid
flowchart TD
  Infrastructure --> Adapters --> Application --> Domain
```

`domain` contains entities, validation and business rules. `application` contains repository ports and use cases. `adapters` contains SQLite and in-memory repositories plus presentation. `infrastructure` owns Express, database setup and the production composition root. Tests use the in-memory implementation and temporary SQLite storage.

See [architecture and API guide](docs/architecture.md) and [Spanish PDF documentation guide](docs/GUIA_DOCUMENTACION.md). GitHub Actions is configured in `.github/workflows/ci.yml`; a real hosted run has not yet been observed. Sources: [Node.js](https://nodejs.org/docs/latest/api/), [TypeScript](https://www.typescriptlang.org/docs/), [Express](https://expressjs.com/), [better-sqlite3](https://github.com/WiseLibs/better-sqlite3), [Vitest](https://vitest.dev/), [Supertest](https://github.com/ladjs/supertest), [ESLint](https://eslint.org/docs/latest/), [Prettier](https://prettier.io/docs/), and [Dependency Cruiser](https://github.com/sverweij/dependency-cruiser).
