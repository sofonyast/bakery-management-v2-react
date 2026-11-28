import React, { createContext, useContext, useReducer, type ReactNode } from 'react';
import type { AppState, CartItem, Product, Sale, ProductionTask, RestockEntry, ViewType, PaymentMethod, User } from '../types';
import { generateSKU } from '../utils/formatting';
import { users, products as mockProducts, sales as mockSales, productionTasks as mockTasks, restockHistory as mockRestock } from '../data/mockData';

interface AppContextValue {
  state: AppState;
  cart: CartItem[];
  addToCart: (product: Product) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  changeCartQuantity: (productId: string, delta: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  completeSale: (paymentMethod: PaymentMethod, amountPaid: number, discount: number) => Sale;
  setView: (view: ViewType) => void;
  addProduct: (product: Omit<Product, 'id' | 'sku'>) => void;
  updateProduct: (id: string, updates: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  restockProduct: (productId: string, quantity: number) => void;
  updateTaskStatus: (taskId: string, status: ProductionTask['status']) => void;
}

const initialUser: User = users[0];

type Action =
  | { type: 'SET_VIEW'; view: ViewType }
  | { type: 'ADD_TO_CART'; product: Product }
  | { type: 'UPDATE_CART_QUANTITY'; productId: string; quantity: number }
  | { type: 'REMOVE_FROM_CART'; productId: string }
  | { type: 'CLEAR_CART' }
  | { type: 'ADD_SALE'; sale: Sale }
  | { type: 'ADD_PRODUCT'; product: Product }
  | { type: 'UPDATE_PRODUCT'; id: string; updates: Partial<Product> }
  | { type: 'DELETE_PRODUCT'; id: string }
  | { type: 'RESTOCK'; entry: RestockEntry }
  | { type: 'UPDATE_TASK'; taskId: string; status: ProductionTask['status'] };

const initialState: AppState = {
  currentUser: initialUser,
  products: mockProducts,
  sales: mockSales,
  productionTasks: mockTasks,
  restockHistory: mockRestock,
  currentView: 'dashboard',
};

function appReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_VIEW':
      return { ...state, currentView: action.view };
    case 'ADD_PRODUCT': {
      
      const count = state.products.filter(p => p.category === action.product.category).length + 1;
      const newProduct = {
        ...action.product,
        id: `p${Date.now()}`,
        sku: generateSKU(action.product.category, count),
      };
      return { ...state, products: [...state.products, newProduct] };
    }
    case 'UPDATE_PRODUCT':
      return {
        ...state,
        products: state.products.map(p =>
          p.id === action.id ? { ...p, ...action.updates } : p
        ),
      };
    case 'DELETE_PRODUCT':
      return {
        ...state,
        products: state.products.filter(p => p.id !== action.id),
      };
    case 'ADD_SALE':
      return {
        ...state,
        sales: [action.sale, ...state.sales],
        products: state.products.map(p => {
          const saleItem = action.sale.items.find(i => i.productId === p.id);
          if (saleItem) {
            return { ...p, stock: p.stock - saleItem.quantity };
          }
          return p;
        }),
      };
    case 'RESTOCK':
      return {
        ...state,
        products: state.products.map(p =>
          p.id === action.entry.productId
            ? { ...p, stock: action.entry.newStock }
            : p
        ),
        restockHistory: [action.entry, ...state.restockHistory],
      };
    case 'UPDATE_TASK':
      return {
        ...state,
        productionTasks: state.productionTasks.map(t =>
          t.id === action.taskId
            ? {
                ...t,
                status: action.status,
                completedAt: action.status === 'ready' ? new Date() : t.completedAt,
              }
            : t
        ),
      };
    default:
      return state;
  }
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const [cart, setCart] = React.useState<CartItem[]>([]);

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  // Uses the latest cart state, so fast repeated clicks add up correctly.
  const changeCartQuantity = (productId: string, delta: number) => {
    setCart(prev =>
      prev
        .map(item =>
          item.product.id === productId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter(item => item.quantity > 0)
    );
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      setCart(prev => prev.filter(item => item.product.id !== productId));
      return;
    }
    setCart(prev =>
      prev.map(item =>
        item.product.id === productId
          ? { ...item, quantity }
          : item
      )
    );
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
  };

  const clearCart = () => setCart([]);

  const completeSale = (paymentMethod: PaymentMethod, amountPaid: number, discount: number): Sale => {
    const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
    const total = subtotal - discount;
    const changeDue = amountPaid - total;

    const sale: Sale = {
      id: `s${Date.now()}`,
      receiptNumber: `R-${String(state.sales.length + 1).padStart(4, '0')}`,
      cashierId: state.currentUser.id,
      items: cart.map(item => ({
        productId: item.product.id,
        productName: item.product.name,
        unitPrice: item.product.price,
        quantity: item.quantity,
        lineTotal: item.product.price * item.quantity,
      })),
      subtotal,
      discount,
      total,
      amountPaid,
      changeDue,
      paymentMethod,
      soldAt: new Date(),
    };

    dispatch({ type: 'ADD_SALE', sale });
    setCart([]);
    return sale;
  };

  const setView = (view: ViewType) => dispatch({ type: 'SET_VIEW', view });

  const addProduct = (product: Omit<Product, 'id' | 'sku'>) => {
    dispatch({ type: 'ADD_PRODUCT', product: product as Product });
  };

  const updateProduct = (id: string, updates: Partial<Product>) => {
    dispatch({ type: 'UPDATE_PRODUCT', id, updates });
  };

  const deleteProduct = (id: string) => {
    dispatch({ type: 'DELETE_PRODUCT', id });
  };

  const restockProduct = (productId: string, quantity: number) => {
    const product = state.products.find(p => p.id === productId);
    if (!product) return;
    const entry: RestockEntry = {
      id: `r${Date.now()}`,
      productId,
      productName: product.name,
      quantityAdded: quantity,
      previousStock: product.stock,
      newStock: product.stock + quantity,
      userId: state.currentUser.id,
      userName: state.currentUser.name,
      date: new Date(),
    };
    dispatch({ type: 'RESTOCK', entry });
  };

  const updateTaskStatus = (taskId: string, status: ProductionTask['status']) => {
    dispatch({ type: 'UPDATE_TASK', taskId, status });
    if (status === 'ready') {
      const task = state.productionTasks.find(t => t.id === taskId);
      if (task) {
        const product = state.products.find(p => p.id === task.productId);
        if (product) {
          const entry: RestockEntry = {
            id: `r${Date.now()}`,
            productId: task.productId,
            productName: task.productName,
            quantityAdded: task.quantity,
            previousStock: product.stock,
            newStock: product.stock + task.quantity,
            userId: state.currentUser.id,
            userName: state.currentUser.name,
            date: new Date(),
          };
          dispatch({ type: 'RESTOCK', entry });
        }
      }
    }
  };

  const value: AppContextValue = {
    state,
    cart,
    addToCart,
    updateCartQuantity,
    changeCartQuantity,
    removeFromCart,
    clearCart,
    completeSale,
    setView,
    addProduct,
    updateProduct,
    deleteProduct,
    restockProduct,
    updateTaskStatus,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
