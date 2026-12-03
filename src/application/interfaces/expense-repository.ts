import type { Expense } from '../../domain/entities/expense.js';
import type { Budget } from '../../domain/entities/budget.js';
import type { Category } from '../../domain/constants.js';
export interface ExpenseRepository {
  saveExpense(expense: Expense): void;
  listExpenses(month: string, category?: Category): Expense[];
  totalFor(month: string, category: Category): number;
  saveBudget(budget: Budget): void;
  listBudgets(): Budget[];
}
