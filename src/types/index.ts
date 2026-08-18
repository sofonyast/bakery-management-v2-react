export type UserRole = 'admin' | 'manager' | 'cashier' | 'baker';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export type ProductCategory = 'Bread' | 'Pastry' | 'Cake' | 'Drink' | 'Other';

export interface Product {
  id: string;
  name: string;
  sku: string;
  category: ProductCategory;
  price: number;
  stock: number;
  lowStockThreshold: number;
  description: string;
  image?: string;
  isActive: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type PaymentMethod = 'cash' | 'card' | 'other';

export interface SaleItem {
  productId: string;
  productName: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface Sale {
  id: string;
  receiptNumber: string;
  cashierId: string;
  items: SaleItem[];
  subtotal: number;
  discount: number;
  total: number;
  amountPaid: number;
  changeDue: number;
  paymentMethod: PaymentMethod;
  soldAt: Date;
}

export type ProductionStatus = 'pending' | 'in_progress' | 'ready';

export interface ProductionTask {
  id: string;
  productId: string;
  productName: string;
  quantity: number;
  status: ProductionStatus;
  assignedTo: string;
  createdBy: string;
  notes: string;
  dueAt: Date;
  completedAt?: Date;
}

export interface RestockEntry {
  id: string;
  productId: string;
  productName: string;
  quantityAdded: number;
  previousStock: number;
  newStock: number;
  userId: string;
  userName: string;
  date: Date;
}

export type ViewType = 'dashboard' | 'products' | 'pos' | 'inventory' | 'production' | 'sales';

export interface AppState {
  currentUser: User;
  products: Product[];
  sales: Sale[];
  productionTasks: ProductionTask[];
  restockHistory: RestockEntry[];
  currentView: ViewType;
}
