export const PRODUCT_CATEGORIES = ['Bread', 'Pastry', 'Cake', 'Drink', 'Other'] as const;

export const PAYMENT_METHODS = ['cash', 'card', 'other'] as const;

export const PRODUCTION_STATUSES = ['pending', 'in_progress', 'ready'] as const;

export const USER_ROLES = ['admin', 'manager', 'cashier', 'baker'] as const;

export const CURRENCY_SYMBOL = '$';

export const ITEMS_PER_PAGE = 15;

export const LOW_STOCK_COLORS = {
  critical: 'bg-red-100 text-red-800',
  warning: 'bg-yellow-100 text-yellow-800',
  ok: 'bg-green-100 text-green-800',
};

export function getStockStatus(stock: number, threshold: number): 'critical' | 'warning' | 'ok' {
  if (stock <= threshold * 0.5) return 'critical';
  if (stock <= threshold) return 'warning';
  return 'ok';
}
