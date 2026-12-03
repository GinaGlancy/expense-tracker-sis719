import { describe, expect, it } from 'vitest';
import request from 'supertest';
import Database from 'better-sqlite3';
import { ExpenseUseCases } from '../src/application/use-cases/expense-use-cases.js';
import { InMemoryExpenseRepository } from '../src/adapters/repositories/in-memory-expense-repository.js';
import { SQLiteExpenseRepository } from '../src/adapters/repositories/sqlite-expense-repository.js';
import { createApp } from '../src/infrastructure/http/app.js';
import { CATEGORY_KEYS } from '../src/domain/constants.js';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const valid = {
  amountCents: 7200,
  category: 'FOOD' as const,
  date: '2026-01-10',
  description: 'Lunch',
};
describe('expense use cases', () => {
  it('rejects zero, negative and over-limit amounts', () => {
    const uc = new ExpenseUseCases(new InMemoryExpenseRepository());
    for (const amountCents of [0, -1, 30001])
      expect(() => uc.addExpense({ ...valid, amountCents })).toThrow();
  });
  it('rejects invalid category, future date and empty description', () => {
    const uc = new ExpenseUseCases(new InMemoryExpenseRepository());
    expect(() => uc.addExpense({ ...valid, category: 'OTHER' as never })).toThrow();
    expect(() => uc.addExpense({ ...valid, date: '2999-01-01' })).toThrow();
    expect(() => uc.addExpense({ ...valid, date: '2026-02-30' })).toThrow();
    expect(() => uc.addExpense({ ...valid, description: '  ' })).toThrow();
  });
  it('records a valid expense', () => {
    expect(
      new ExpenseUseCases(new InMemoryExpenseRepository()).addExpense(valid).expense
        .amountCents,
    ).toBe(7200);
  });
  it('raises near limit at the configured threshold', () => {
    const uc = new ExpenseUseCases(new InMemoryExpenseRepository());
    uc.setBudget('FOOD', 10000);
    expect(uc.addExpense({ ...valid, amountCents: 7200 }).status).toBe(
      'CERCA DEL LÍMITE',
    );
  });
  it('records overspending and reports exceeded', () => {
    const uc = new ExpenseUseCases(new InMemoryExpenseRepository());
    uc.setBudget('FOOD', 10000);
    expect(uc.addExpense({ ...valid, amountCents: 10100 }).status).toBe('EXCEDIDO');
    expect(uc.expenses('2026-01')).toHaveLength(1);
  });
  it('does not alert without a budget', () => {
    expect(
      new ExpenseUseCases(new InMemoryExpenseRepository()).addExpense(valid).status,
    ).toBe('SIN PRESUPUESTO');
  });
  it('summarizes every category and keeps months separate', () => {
    const uc = new ExpenseUseCases(new InMemoryExpenseRepository());
    uc.setBudget('FOOD', 10000);
    uc.addExpense(valid);
    uc.addExpense({ ...valid, date: '2026-02-10', amountCents: 3000 });
    expect(uc.summary('2026-01')).toHaveLength(5);
    expect(uc.summary('2026-01')[0]?.totalCents).toBe(7200);
  });
  it('filters by category and orders by date', () => {
    const uc = new ExpenseUseCases(new InMemoryExpenseRepository());
    uc.addExpense(valid);
    uc.addExpense({ ...valid, category: 'HEALTH', date: '2026-01-02' });
    expect(uc.expenses('2026-01', 'FOOD')).toHaveLength(1);
    expect(uc.expenses('2026-01')[0]?.date).toBe('2026-01-02');
  });
  it('updates budgets and accepts all five categories', () => {
    const uc = new ExpenseUseCases(new InMemoryExpenseRepository());
    CATEGORY_KEYS.forEach((category) => uc.setBudget(category, 5000));
    uc.setBudget('FOOD', 8000);
    expect(uc.budgets()).toHaveLength(5);
    expect(uc.budgets().find((b) => b.category === 'FOOD')?.amountCents).toBe(8000);
  });
  it('serves the REST API with JSON and text presentation', async () => {
    const app = createApp(new ExpenseUseCases(new InMemoryExpenseRepository()));
    const created = await request(app)
      .post('/api/expenses')
      .send({ amount: 12, category: 'FOOD', date: '2026-01-10', description: 'Meal' });
    expect(created.status).toBe(201);
    expect(created.body.expense.amountCents).toBe(1200);
    expect(
      (await request(app).get('/api/summary?month=2026-01&format=text')).text,
    ).toContain('FOOD');
  });
  it('persists SQLite data after closing and reopening the connection', () => {
    const dir = mkdtempSync(join(tmpdir(), 'expense-test-'));
    const p = join(dir, 'test.sqlite');
    try {
      let db = new Database(p);
      let repo = new SQLiteExpenseRepository(db);
      repo.saveBudget({ category: 'FOOD', amountCents: 10000 });
      repo.saveExpense({ id: 'persist', ...valid });
      db.close();
      db = new Database(p);
      repo = new SQLiteExpenseRepository(db);
      expect(repo.listExpenses('2026-01')).toHaveLength(1);
      expect(repo.listBudgets()).toHaveLength(1);
      db.close();
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
  it('returns 400 for malformed month input', async () => {
    const app = createApp(new ExpenseUseCases(new InMemoryExpenseRepository()));
    expect((await request(app).get('/api/expenses?month=bad')).status).toBe(400);
  });
});
