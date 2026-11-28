import { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { SearchBar } from '../common/SearchBar';
import { Icon } from '../common/Icon';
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
        const matchesLow = !showLowOnly || p.stock <= p.lowStockThreshold;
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
    <div className="space-y-6">
      <h2 className="text-3xl font-medium tracking-tight text-ink">Inventory</h2>

      {lowStockCount > 0 && (
        <p className="flex items-center gap-2 text-sm text-ink">
          <Icon name="alert" className="text-warn" />
          {lowStockCount} product{lowStockCount !== 1 ? 's are' : ' is'} at or below low stock threshold
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <div className="w-full max-w-sm">
          <SearchBar value={search} onChange={setSearch} placeholder="Search products..." />
        </div>
        <select
          value={categoryFilter}
          onChange={e => setCategoryFilter(e.target.value as typeof categoryFilter)}
          className="field w-44"
        >
          <option value="All">All Categories</option>
          {categories.map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
        <label className="flex items-center gap-2 text-sm text-ink-2">
          <input
            type="checkbox"
            checked={showLowOnly}
            onChange={e => setShowLowOnly(e.target.checked)}
            className="size-4 accent-crust"
          />
          Low stock only
        </label>
      </div>

      <div className="card overflow-x-auto">
        <table className="min-w-full">
          <thead className="border-b border-line bg-raised/60">
            <tr>
              <th className="th">Product</th>
              <th className="th">Category</th>
              <th className="th">Stock level</th>
              <th className="th text-right">Threshold</th>
              <th className="th">Status</th>
              <th className="th">Restock</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {products.map(product => {
              const isLowStock = product.stock <= product.lowStockThreshold;
              // Bar shows stock against twice the threshold, so the threshold sits at the middle.
              const fill = Math.min(product.stock / Math.max(product.lowStockThreshold * 2, 1), 1);
              return (
                <tr
                  key={product.id}
                  data-low-stock={isLowStock || undefined}
                  className="transition-colors duration-150 hover:bg-raised/60"
                >
                  <td className="px-4 py-3">
                    <p className="text-sm text-ink">{product.name}</p>
                    <p className="code text-xs text-ink-3">{product.sku}</p>
                  </td>
                  <td className="td text-ink-2">{product.category}</td>
                  <td className="td">
                    <div className="flex items-center gap-3">
                      <span className={`num w-10 text-right ${isLowStock ? 'font-medium text-bad' : 'text-ink'}`}>
                        {product.stock}
                      </span>
                      <span className="relative h-1.5 w-28 overflow-hidden rounded-full bg-raised" aria-hidden="true">
                        <span
                          className={`absolute inset-y-0 left-0 rounded-full ${isLowStock ? 'bg-bad' : 'bg-ink/30'}`}
                          style={{ width: `${fill * 100}%` }}
                        />
                        <span className="absolute inset-y-0 left-1/2 w-px bg-card" />
                      </span>
                    </div>
                  </td>
                  <td className="td num text-right text-ink-3">{product.lowStockThreshold}</td>
                  <td className="td">
                    <span className="inline-flex items-center gap-1.5 text-xs text-ink-2">
                      <span className={`size-1.5 rounded-full ${isLowStock ? 'bg-bad' : 'bg-good'}`} aria-hidden="true" />
                      {isLowStock ? 'Low stock' : 'OK'}
                    </span>
                  </td>
                  <td className="td">
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min="1"
                        value={restockQuantities[product.id] || ''}
                        onChange={e => setRestockQuantities(prev => ({ ...prev, [product.id]: e.target.value }))}
                        placeholder="Qty"
                        className="field num h-8 w-20"
                        aria-label={`Restock quantity for ${product.name}`}
                      />
                      <button
                        onClick={() => handleRestock(product.id)}
                        disabled={!restockQuantities[product.id] || parseInt(restockQuantities[product.id]) <= 0}
                        className="btn-secondary h-8 px-3"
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

      <div className="card overflow-hidden">
        <h3 className="px-5 pt-5 pb-3 text-base font-medium text-ink">Restock history</h3>
        {state.restockHistory.length === 0 ? (
          <p className="px-5 pb-5 text-sm text-ink-3">No restock history yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="border-y border-line bg-raised/60">
                <tr>
                  <th className="th">Date</th>
                  <th className="th">Product</th>
                  <th className="th text-right">Added</th>
                  <th className="th text-right">Previous</th>
                  <th className="th text-right">New stock</th>
                  <th className="th">By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {state.restockHistory.map(entry => (
                  <tr key={entry.id}>
                    <td className="td num text-ink-3">
                      {new Date(entry.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </td>
                    <td className="td text-ink">{entry.productName}</td>
                    <td className="td num text-right text-good">+{entry.quantityAdded}</td>
                    <td className="td num text-right text-ink-3">{entry.previousStock}</td>
                    <td className="td num text-right text-ink">{entry.newStock}</td>
                    <td className="td text-ink-2">{entry.userName}</td>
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
