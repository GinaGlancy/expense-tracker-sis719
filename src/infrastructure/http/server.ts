import Database from 'better-sqlite3';
import { SQLiteExpenseRepository } from '../../adapters/repositories/sqlite-expense-repository.js';
import { ExpenseUseCases } from '../../application/use-cases/expense-use-cases.js';
import { createApp } from './app.js';
const db = new Database(process.env.DATABASE_PATH ?? 'expenses.sqlite');
const repository = new SQLiteExpenseRepository(db);
const useCases = new ExpenseUseCases(repository);
const app = createApp(useCases);
const port = Number(process.env.PORT ?? 3000);
app.listen(port, () =>
  console.log(`Expense Tracker listening on http://localhost:${port}`),
);
