import type { User, Product, Sale, ProductionTask, RestockEntry } from '../types';

// Sample dates are relative to today, so the dashboard always shows a live week.
function at(daysFromToday: number, time: string): Date {
  const [h, m] = time.split(':').map(Number);
  const d = new Date();
  d.setDate(d.getDate() + daysFromToday);
  d.setHours(h, m, 0, 0);
  return d;
}

export const users: User[] = [
  { id: 'u1', name: 'Alice Admin', email: 'admin@bakery.com', role: 'admin' },
  { id: 'u2', name: 'Mike Manager', email: 'manager@bakery.com', role: 'manager' },
  { id: 'u3', name: 'Sarah Cashier', email: 'cashier@bakery.com', role: 'cashier' },
  { id: 'u4', name: 'Bob Baker', email: 'baker@bakery.com', role: 'baker' },
];

export const products: Product[] = [
  { id: 'p1', name: 'Sourdough Bread', sku: 'BRD-001', category: 'Bread', price: 5.99, stock: 45, lowStockThreshold: 10, description: 'Classic sourdough loaf', isActive: true },
  { id: 'p2', name: 'Whole Wheat Bread', sku: 'BRD-002', category: 'Bread', price: 4.99, stock: 30, lowStockThreshold: 10, description: 'Healthy whole wheat', isActive: true },
  { id: 'p3', name: 'Croissant', sku: 'PST-001', category: 'Pastry', price: 3.49, stock: 60, lowStockThreshold: 15, description: 'Buttery French croissant', isActive: true },
  { id: 'p4', name: 'Pain au Chocolat', sku: 'PST-002', category: 'Pastry', price: 3.99, stock: 40, lowStockThreshold: 15, description: 'Chocolate-filled pastry', isActive: true },
  { id: 'p5', name: 'Blueberry Muffin', sku: 'PST-003', category: 'Pastry', price: 2.99, stock: 50, lowStockThreshold: 10, description: 'Fresh blueberry muffin', isActive: true },
  { id: 'p6', name: 'Chocolate Cake', sku: 'CAK-001', category: 'Cake', price: 29.99, stock: 8, lowStockThreshold: 5, description: 'Rich chocolate layer cake', isActive: true },
  { id: 'p7', name: 'Cheesecake', sku: 'CAK-002', category: 'Cake', price: 34.99, stock: 5, lowStockThreshold: 3, description: 'New York style cheesecake', isActive: true },
  { id: 'p8', name: 'Carrot Cake', sku: 'CAK-003', category: 'Cake', price: 27.99, stock: 4, lowStockThreshold: 5, description: 'Spiced carrot cake with cream cheese frosting', isActive: true },
  { id: 'p9', name: 'Coffee', sku: 'DRK-001', category: 'Drink', price: 2.49, stock: 200, lowStockThreshold: 50, description: 'Fresh brewed coffee', isActive: true },
  { id: 'p10', name: 'Orange Juice', sku: 'DRK-002', category: 'Drink', price: 3.99, stock: 3, lowStockThreshold: 20, description: 'Fresh squeezed OJ', isActive: true },
  { id: 'p11', name: 'Baguette', sku: 'BRD-003', category: 'Bread', price: 3.99, stock: 25, lowStockThreshold: 10, description: 'French baguette', isActive: true },
  { id: 'p12', name: 'Cinnamon Roll', sku: 'PST-004', category: 'Pastry', price: 3.49, stock: 35, lowStockThreshold: 10, description: 'Glazed cinnamon roll', isActive: true },
];

export const sales: Sale[] = [
  {
    id: 's1', receiptNumber: 'R-0001', cashierId: 'u3',
    items: [
      { productId: 'p1', productName: 'Sourdough Bread', unitPrice: 5.99, quantity: 2, lineTotal: 11.98 },
      { productId: 'p9', productName: 'Coffee', unitPrice: 2.49, quantity: 1, lineTotal: 2.49 },
    ],
    subtotal: 14.47, discount: 0, total: 14.47, amountPaid: 15.00, changeDue: 0.53,
    paymentMethod: 'cash', soldAt: at(-3, '09:15'),
  },
  {
    id: 's2', receiptNumber: 'R-0002', cashierId: 'u3',
    items: [
      { productId: 'p6', productName: 'Chocolate Cake', unitPrice: 29.99, quantity: 1, lineTotal: 29.99 },
    ],
    subtotal: 29.99, discount: 5.00, total: 24.99, amountPaid: 25.00, changeDue: 0.01,
    paymentMethod: 'card', soldAt: at(-1, '10:30'),
  },
  {
    id: 's3', receiptNumber: 'R-0003', cashierId: 'u3',
    items: [
      { productId: 'p3', productName: 'Croissant', unitPrice: 3.49, quantity: 3, lineTotal: 10.47 },
      { productId: 'p5', productName: 'Blueberry Muffin', unitPrice: 2.99, quantity: 2, lineTotal: 5.98 },
    ],
    subtotal: 16.45, discount: 0, total: 16.45, amountPaid: 20.00, changeDue: 3.55,
    paymentMethod: 'cash', soldAt: at(0, '07:40'),
  },
  {
    id: 's4', receiptNumber: 'R-0004', cashierId: 'u3',
    items: [
      { productId: 'p2', productName: 'Whole Wheat Bread', unitPrice: 4.99, quantity: 1, lineTotal: 4.99 },
      { productId: 'p9', productName: 'Coffee', unitPrice: 2.49, quantity: 2, lineTotal: 4.98 },
    ],
    subtotal: 9.97, discount: 0, total: 9.97, amountPaid: 10.00, changeDue: 0.03,
    paymentMethod: 'cash', soldAt: at(0, '08:05'),
  },
];

export const productionTasks: ProductionTask[] = [
  { id: 't1', productId: 'p1', productName: 'Sourdough Bread', quantity: 20, status: 'in_progress', assignedTo: 'u4', createdBy: 'u2', notes: 'Extra batch for weekend rush', dueAt: at(1, '06:00') },
  { id: 't2', productId: 'p3', productName: 'Croissant', quantity: 40, status: 'pending', assignedTo: 'u4', createdBy: 'u2', notes: '', dueAt: at(1, '07:00') },
  { id: 't3', productId: 'p6', productName: 'Chocolate Cake', quantity: 5, status: 'ready', assignedTo: 'u4', createdBy: 'u1', notes: 'Special order for event', dueAt: at(0, '12:00'), completedAt: at(0, '06:45') },
  { id: 't4', productId: 'p12', productName: 'Cinnamon Roll', quantity: 30, status: 'pending', assignedTo: '', createdBy: 'u2', notes: 'Morning batch', dueAt: at(1, '05:00') },
  { id: 't5', productId: 'p11', productName: 'Baguette', quantity: 15, status: 'in_progress', assignedTo: 'u4', createdBy: 'u2', notes: '', dueAt: at(1, '06:30') },
];

export const restockHistory: RestockEntry[] = [
  { id: 'r1', productId: 'p1', productName: 'Sourdough Bread', quantityAdded: 20, previousStock: 25, newStock: 45, userId: 'u2', userName: 'Mike Manager', date: at(-2, '08:00') },
  { id: 'r2', productId: 'p9', productName: 'Coffee', quantityAdded: 100, previousStock: 100, newStock: 200, userId: 'u1', userName: 'Alice Admin', date: at(-3, '10:00') },
  { id: 'r3', productId: 'p3', productName: 'Croissant', quantityAdded: 30, previousStock: 30, newStock: 60, userId: 'u2', userName: 'Mike Manager', date: at(-2, '09:00') },
];
