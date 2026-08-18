import { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import type { ProductCategory } from '../types';

export function useProducts() {
  const { state, addProduct, updateProduct, deleteProduct } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<ProductCategory | 'All'>('All');
  const [showActiveOnly, setShowActiveOnly] = useState(true);

  const filteredProducts = useMemo(() => {
    return state.products.filter(product => {
      // BUG: Case-sensitive search — "sourdough" won't find "Sourdough Bread"
      // Should use .toLowerCase() on both sides for case-insensitive matching
      const matchesSearch =
        searchTerm === '' ||
        product.name.includes(searchTerm) ||
        product.sku.includes(searchTerm);

      const matchesCategory =
        categoryFilter === 'All' || product.category === categoryFilter;

      const matchesActive = !showActiveOnly || product.isActive;

      return matchesSearch && matchesCategory && matchesActive;
    });
  }, [state.products, searchTerm, categoryFilter, showActiveOnly]);

  const categories: ProductCategory[] = ['Bread', 'Pastry', 'Cake', 'Drink', 'Other'];

  return {
    products: filteredProducts,
    allProducts: state.products,
    searchTerm,
    setSearchTerm,
    categoryFilter,
    setCategoryFilter,
    showActiveOnly,
    setShowActiveOnly,
    categories,
    addProduct,
    updateProduct,
    deleteProduct,
  };
}
