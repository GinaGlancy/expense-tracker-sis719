import { CATEGORY_KEYS, statusFor, type Category } from '../../domain/constants.js';
import { createExpense } from '../../domain/entities/expense.js';
import { createBudget } from '../../domain/entities/budget.js';
import type { ExpenseRepository } from '../interfaces/expense-repository.js';

export class ExpenseUseCases {
  constructor(private readonly repository: ExpenseRepository) {}
  setBudget(category: Category, amountCents: number) {
    const budget = createBudget(category, amountCents);
    this.repository.saveBudget(budget);
    return budget;
  }
  budgets() {
    return this.repository.listBudgets();
  }
  addExpense(input: {
    amountCents: number;
    category: Category;
    date: string;
    description: string;
  }) {
    const expense = createExpense(input);
    this.repository.saveExpense(expense);
    const month = expense.date.slice(0, 7);
    const totalCents = this.repository.totalFor(month, expense.category);
    const budgetCents = this.repository
      .listBudgets()
      .find((b) => b.category === expense.category)?.amountCents;
    return { expense, totalCents, status: statusFor(totalCents, budgetCents) };
  }
  expenses(month: string, category?: Category) {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month))
      throw new Error('Month must use YYYY-MM format.');
    if (category && !CATEGORY_KEYS.includes(category))
      throw new Error('Unknown expense category.');
    return this.repository
      .listExpenses(month, category)
      .sort((a, b) => a.date.localeCompare(b.date));
  }
  summary(month: string) {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month))
      throw new Error('Month must use YYYY-MM format.');
    const budgets = this.repository.listBudgets();
    return CATEGORY_KEYS.map((category) => {
      const totalCents = this.repository.totalFor(month, category);
      const budgetCents = budgets.find((b) => b.category === category)?.amountCents;
      return {
        category,
        totalCents,
        budgetCents: budgetCents ?? null,
        remainingCents: budgetCents === undefined ? null : budgetCents - totalCents,
        status: statusFor(totalCents, budgetCents),
      };
    });
  }
}
