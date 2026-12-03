import type { ExpenseRepository } from '../../application/interfaces/expense-repository.js';
import type { Expense } from '../../domain/entities/expense.js';
import type { Budget } from '../../domain/entities/budget.js';
import type { Category } from '../../domain/constants.js';
export class InMemoryExpenseRepository implements ExpenseRepository {
  private readonly expenses = new Map<string, Expense>();
  private readonly budgets = new Map<Category, Budget>();
  saveExpense(expense: Expense) {
    this.expenses.set(expense.id, expense);
  }
  listExpenses(month: string, category?: Category) {
    return [...this.expenses.values()].filter(
      (e) => e.date.startsWith(month) && (!category || e.category === category),
    );
  }
  totalFor(month: string, category: Category) {
    return this.listExpenses(month, category).reduce((sum, e) => sum + e.amountCents, 0);
  }
  saveBudget(budget: Budget) {
    this.budgets.set(budget.category, budget);
  }
  listBudgets() {
    return [...this.budgets.values()];
  }
}
