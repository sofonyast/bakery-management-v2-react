import { describe, it, expect } from 'vitest';
import { formatCurrency, formatDate, formatDateTime, generateReceiptNumber, generateSKU } from '../utils/formatting';
import { validateEmail, validatePrice, validateStock, validateRequired } from '../utils/validation';
import { calculateSubtotal, calculateTotal, calculateChange } from '../utils/calculations';

describe('Formatting Utilities', () => {
  it('formats currency correctly', () => {
    expect(formatCurrency(10.5)).toBe('$10.50');
    expect(formatCurrency(0)).toBe('$0.00');
    expect(formatCurrency(100.99)).toBe('$100.99');
  });

  it('formats date correctly', () => {
    const date = new Date('2026-08-18');
    expect(formatDate(date)).toContain('2026');
    expect(formatDate(date)).toContain('Aug');
  });

  it('generates receipt numbers', () => {
    expect(generateReceiptNumber(0)).toBe('R-0001');
    expect(generateReceiptNumber(99)).toBe('R-0100');
  });

  it('generates SKUs', () => {
    expect(generateSKU('Bread', 1)).toBe('BRD-001');
    expect(generateSKU('Cake', 10)).toBe('CAK-010');
  });
});

describe('Validation Utilities', () => {
  it('validates email', () => {
    expect(validateEmail('test@example.com')).toBe(true);
    expect(validateEmail('invalid')).toBe(false);
    expect(validateEmail('test@')).toBe(false);
  });

  it('validates price', () => {
    expect(validatePrice('10.99')).toBe(true);
    expect(validatePrice('0')).toBe(true);
    expect(validatePrice('-5')).toBe(false);
    expect(validatePrice('abc')).toBe(false);
  });

  it('validates stock', () => {
    expect(validateStock('10')).toBe(true);
    expect(validateStock('0')).toBe(true);
    expect(validateStock('-1')).toBe(false);
    expect(validateStock('abc')).toBe(false);
  });

  it('validates required fields', () => {
    expect(validateRequired('hello')).toBe(true);
    expect(validateRequired('  ')).toBe(false);
    expect(validateRequired('')).toBe(false);
  });
});

describe('Calculation Utilities', () => {
  it('calculates subtotal', () => {
    const items = [
      { product: { price: 5.99, id: '1', name: 'Bread', sku: 'B01', category: 'Bread' as const, stock: 10, lowStockThreshold: 5, description: '', isActive: true }, quantity: 2 },
      { product: { price: 3.49, id: '2', name: 'Croissant', sku: 'C01', category: 'Pastry' as const, stock: 10, lowStockThreshold: 5, description: '', isActive: true }, quantity: 3 },
    ];
    expect(calculateSubtotal(items)).toBeCloseTo(22.45);
  });

  it('calculates total with discount', () => {
    expect(calculateTotal(100, 10)).toBe(90);
    expect(calculateTotal(100, 0)).toBe(100);
    expect(calculateTotal(100, 150)).toBe(0);
  });

  it('calculates change', () => {
    expect(calculateChange(20, 15.50)).toBeCloseTo(4.50);
    expect(calculateChange(10, 15)).toBe(0);
  });
});
