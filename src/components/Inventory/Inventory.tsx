import { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { SearchBar } from '../common/SearchBar';
import type { ProductCategory } from '../../types';

export function Inventory() {
  const { state, restockProduct } = useApp();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<ProductCategory | 'All'>('All');
  const [showLowOnly, setShowLowOnly] = useState(false);
  const [restockQuantities, setRestockQuantities] = useState<Record<string, string>>({});

  const products = useMemo(() => {
    return state.products
      .filter(p => {
        const matchesSearch = search === '' ||
          p.name.toLowerCase().includes(search.toLowerCase()) ||
          p.sku.toLowerCase().includes(search.toLowerCase());
        const matchesCategory = categoryFilter === 'All' || p.category === categoryFilter;
        // BUG: Low stock comparison inverted — shows items with stock ABOVE threshold
        const matchesLow = !showLowOnly || p.stock >= p.lowStockThreshold;
        return matchesSearch && matchesCategory && matchesLow;
      })
      .sort((a, b) => a.stock - b.stock);
  }, [state.products, search, categoryFilter, showLowOnly]);

  const lowStockCount = state.products.filter(p => p.stock <= p.lowStockThreshold).length;

  const handleRestock = (productId: string) => {
    const qty = parseInt(restockQuantities[productId] || '0');
    if (qty > 0) {
      restockProduct(productId, qty);
      setRestockQuantities(prev => ({ ...prev, [productId]: '' }));
    }
  };

  const categories: ProductCategory[] = ['Bread', 'Pastry', 'Cake', 'Drink', 'Other'];

  return (
    <div className="p-6 space-y-4">
      <h2 className="text-2xl font-bold text-gray-900">Inventory Management</h2>

      {lowStockCount > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3">
          <p className="text-sm text-red-800 font-medium">
            ⚠️ {lowStockCount} product{lowStockCount !== 1 ? 's are' : ' is'} at or below low stock threshold
          </p>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-4">
        <div className="flex-1 min-w-[200px] max-w-md">
          <SearchBar value={search} onChange={setSearch} placeholder="Search products..." />
        </div>
        <select
          value={categoryFilter}
          onChange={e => setCategoryFilter(e.target.value as typeof categoryFilter)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
        >
          <option value="All">All Categories</option>
          {categories.map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={showLowOnly}
            onChange={e => setShowLowOnly(e.target.checked)}
            className="rounded border-gray-300"
          />
          Low stock only
        </label>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Stock</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Threshold</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Restock</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {products.map(product => {
              const isLowStock = product.stock <= product.lowStockThreshold;
              return (
                <tr
                  key={product.id}
                  className={isLowStock ? 'bg-red-50' : 'hover:bg-gray-50'}
                >
                  <td className="px-4 py-3">
                    <p className="text-sm font-medium text-gray-900">{product.name}</p>
                    <p className="text-xs text-gray-500 font-mono">{product.sku}</p>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">{product.category}</td>
                  <td className="px-4 py-3">
                    <span className={`text-sm font-bold ${isLowStock ? 'text-red-600' : 'text-gray-900'}`}>
                      {product.stock}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-500">{product.lowStockThreshold}</td>
                  <td className="px-4 py-3">
                    {isLowStock ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                        Low Stock
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        OK
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="1"
                        value={restockQuantities[product.id] || ''}
                        onChange={e => setRestockQuantities(prev => ({ ...prev, [product.id]: e.target.value }))}
                        placeholder="Qty"
                        className="w-20 border border-gray-300 rounded px-2 py-1 text-sm"
                        aria-label={`Restock quantity for ${product.name}`}
                      />
                      <button
                        onClick={() => handleRestock(product.id)}
                        disabled={!restockQuantities[product.id] || parseInt(restockQuantities[product.id]) <= 0}
                        className="px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
                      >
                        Restock
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Restock History */}
      <div className="bg-white rounded-lg shadow p-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-3">Restock History</h3>
        {state.restockHistory.length === 0 ? (
          <p className="text-sm text-gray-500">No restock history yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 text-sm">
              <thead>
                <tr>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Added</th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Previous</th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">New Stock</th>
                  <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {state.restockHistory.map(entry => (
                  <tr key={entry.id}>
                    <td className="px-3 py-2 text-gray-600">{new Date(entry.date).toLocaleDateString()}</td>
                    <td className="px-3 py-2 font-medium">{entry.productName}</td>
                    <td className="px-3 py-2 text-green-600 font-medium">+{entry.quantityAdded}</td>
                    <td className="px-3 py-2 text-gray-500">{entry.previousStock}</td>
                    <td className="px-3 py-2 font-medium">{entry.newStock}</td>
                    <td className="px-3 py-2 text-gray-500">{entry.userName}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
