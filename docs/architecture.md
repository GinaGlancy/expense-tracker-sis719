# Architecture and API guide

```mermaid
flowchart TD
  Infrastructure --> Adapters --> Application --> Domain
```

Domain owns entities, allowed categories, validation and budget status rules. Application coordinates use cases through repository interfaces. Adapters implement memory and SQLite repositories, HTTP controllers and presentation. Infrastructure initializes SQLite, Express and the single production composition root.

```mermaid
flowchart LR
  Request --> Controller --> UseCase --> ValidateExpense --> Repository --> AccumulateMonth --> BudgetStatus --> Presenter --> Response
```

SQLite stores integer cents and persists budgets and expenses in `expenses.sqlite` (override with `DATABASE_PATH`). API examples:

```sh
curl -X POST http://localhost:3000/api/budgets -H "Content-Type: application/json" -d '{"category":"FOOD","amount":500}'
curl -X POST http://localhost:3000/api/expenses -H "Content-Type: application/json" -d '{"amount":20,"category":"FOOD","date":"2026-12-01","description":"Lunch"}'
curl 'http://localhost:3000/api/summary?month=2026-12&format=text'
```

Run with `npm ci`, `npm run dev`; run quality checks with `npm test`, `npm run build`, `npm run lint`, `npm run format:check`, and `npm run deps:check`.
