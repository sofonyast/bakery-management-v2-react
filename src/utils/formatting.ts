export function formatCurrency(amount: number, currencySymbol = '$'): string {
  return `${currencySymbol}${amount.toFixed(2)}`;
}

export function formatDate(date: Date): string {
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(date: Date): string {
  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function generateReceiptNumber(salesCount: number): string {
  return `R-${String(salesCount + 1).padStart(4, '0')}`;
}

const SKU_PREFIXES: Record<string, string> = {
  Bread: 'BRD',
  Pastry: 'PST',
  Cake: 'CAK',
  Drink: 'DRK',
  Other: 'OTH',
};

export function generateSKU(category: string, count: number): string {
  const prefix = SKU_PREFIXES[category] ?? category.substring(0, 3).toUpperCase();
  return `${prefix}-${String(count).padStart(3, '0')}`;
}
