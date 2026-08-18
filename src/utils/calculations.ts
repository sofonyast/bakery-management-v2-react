import type { CartItem, SaleItem } from '../types';

export function calculateSubtotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
}

export function calculateTotal(subtotal: number, discount: number): number {
  return Math.max(0, subtotal - discount);
}

export function calculateChange(amountPaid: number, total: number): number {
  return Math.max(0, amountPaid - total);
}

export function calculateLineTotal(unitPrice: number, quantity: number): number {
  return unitPrice * quantity;
}

export function calculateRevenue(sales: { total: number }[]): number {
  return sales.reduce((sum, sale) => sum + sale.total, 0);
}

export function calculateAverageOrderValue(sales: { total: number }[]): number {
  if (sales.length === 0) return 0;
  return sales.reduce((sum, sale) => sum + sale.total, 0) / sales.length;
}

export function calculateStockValue(products: { price: number; stock: number }[]): number {
  return products.reduce((sum, p) => sum + p.price * p.stock, 0);
}
