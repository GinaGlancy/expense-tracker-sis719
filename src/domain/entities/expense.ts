import { CATEGORY_KEYS, type Category, MAX_EXPENSE_CENTS } from '../constants.js';

export interface Expense {
  id: string;
  amountCents: number;
  category: Category;
  date: string;
  description: string;
}
export function createExpense(
  input: Omit<Expense, 'id'> & { id?: string },
  now = new Date(),
): Expense {
  if (
    !Number.isSafeInteger(input.amountCents) ||
    input.amountCents <= 0 ||
    input.amountCents > MAX_EXPENSE_CENTS
  )
    throw new Error('Amount must be greater than zero and at most 300 Bs.');
  if (!CATEGORY_KEYS.includes(input.category))
    throw new Error('Unknown expense category.');
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(input.date) ||
    Number.isNaN(Date.parse(`${input.date}T00:00:00Z`)) ||
    new Date(`${input.date}T00:00:00Z`).toISOString().slice(0, 10) !== input.date
  )
    throw new Error('Date must be a valid YYYY-MM-DD date.');
  if (input.date > now.toISOString().slice(0, 10))
    throw new Error('Expense date cannot be in the future.');
  if (!input.description.trim()) throw new Error('Description cannot be empty.');
  return {
    ...input,
    id: input.id ?? crypto.randomUUID(),
    description: input.description.trim(),
  };
}
