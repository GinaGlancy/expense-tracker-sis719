import type Database from 'better-sqlite3';
import type { ExpenseRepository } from '../../application/interfaces/expense-repository.js';
import type { Expense } from '../../domain/entities/expense.js';
import type { Budget } from '../../domain/entities/budget.js';
import type { Category } from '../../domain/constants.js';
export class SQLiteExpenseRepository implements ExpenseRepository {
  constructor(private readonly db: Database.Database) {
    db.exec(
      'CREATE TABLE IF NOT EXISTS expenses (id TEXT PRIMARY KEY, amount_cents INTEGER NOT NULL, category TEXT NOT NULL, date TEXT NOT NULL, description TEXT NOT NULL); CREATE INDEX IF NOT EXISTS expense_month_category ON expenses(date, category); CREATE TABLE IF NOT EXISTS budgets (category TEXT PRIMARY KEY, amount_cents INTEGER NOT NULL)',
    );
  }
  saveExpense(e: Expense) {
    this.db
      .prepare('INSERT INTO expenses VALUES (?, ?, ?, ?, ?)')
      .run(e.id, e.amountCents, e.category, e.date, e.description);
  }
  listExpenses(month: string, category?: Category): Expense[] {
    const rows = category
      ? this.db
          .prepare(
            'SELECT * FROM expenses WHERE date LIKE ? AND category = ? ORDER BY date',
          )
          .all(`${month}-%`, category)
      : this.db
          .prepare('SELECT * FROM expenses WHERE date LIKE ? ORDER BY date')
          .all(`${month}-%`);
    return rows.map((r) => {
      const row = r as {
        id: string;
        amount_cents: number;
        category: Category;
        date: string;
        description: string;
      };
      return {
        id: row.id,
        amountCents: row.amount_cents,
        category: row.category,
        date: row.date,
        description: row.description,
      };
    });
  }
  totalFor(month: string, category: Category) {
    return (
      this.db
        .prepare(
          'SELECT COALESCE(SUM(amount_cents), 0) AS total FROM expenses WHERE date LIKE ? AND category = ?',
        )
        .get(`${month}-%`, category) as { total: number }
    ).total;
  }
  saveBudget(b: Budget) {
    this.db
      .prepare(
        'INSERT INTO budgets VALUES (?, ?) ON CONFLICT(category) DO UPDATE SET amount_cents = excluded.amount_cents',
      )
      .run(b.category, b.amountCents);
  }
  listBudgets(): Budget[] {
    return this.db
      .prepare('SELECT category, amount_cents FROM budgets')
      .all()
      .map((r) => {
        const row = r as { category: Category; amount_cents: number };
        return { category: row.category, amountCents: row.amount_cents };
      });
  }
}
