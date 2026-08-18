export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function validatePrice(price: string): boolean {
  const num = parseFloat(price);
  return !isNaN(num) && num >= 0;
}

export function validateStock(stock: string): boolean {
  const num = parseInt(stock, 10);
  return !isNaN(num) && num >= 0;
}

export function validateRequired(value: string): boolean {
  return value.trim().length > 0;
}

export function validateMinLength(value: string, min: number): boolean {
  return value.length >= min;
}

export function validateMaxLength(value: string, max: number): boolean {
  return value.length <= max;
}
