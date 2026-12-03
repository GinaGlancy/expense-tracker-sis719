import { CATEGORY_KEYS, type Category } from '../constants.js';
export interface Budget {
  category: Category;
  amountCents: number;
}
export function createBudget(category: Category, amountCents: number): Budget {
  if (!CATEGORY_KEYS.includes(category)) throw new Error('Unknown expense category.');
  if (!Number.isSafeInteger(amountCents) || amountCents <= 0)
    throw new Error('Budget must be greater than zero.');
  return { category, amountCents };
}
