export const MAX_EXPENSE_CENTS = (2 + 1) * 100 * 100;
export const ALERT_THRESHOLD_PERCENT = 70 + 2;
export const STUDENT_NAME = 'PENDIENTE: completar nombre completo';

export const CATEGORIES = {
  FOOD: 'Alimentación',
  TRANSPORT: 'Transporte',
  HEALTH: 'Salud',
  EDUCATION: 'Educación',
  ENTERTAINMENT: 'Entretenimiento',
} as const;
export type Category = keyof typeof CATEGORIES;
export const CATEGORY_KEYS = Object.keys(CATEGORIES) as Category[];

export type BudgetStatus = 'OK' | 'CERCA DEL LÍMITE' | 'EXCEDIDO' | 'SIN PRESUPUESTO';
export function statusFor(total: number, budget: number | undefined): BudgetStatus {
  if (budget === undefined) return 'SIN PRESUPUESTO';
  if (total > budget) return 'EXCEDIDO';
  if (total * 100 >= budget * ALERT_THRESHOLD_PERCENT) return 'CERCA DEL LÍMITE';
  return 'OK';
}
