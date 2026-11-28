import { useState } from 'react';
import { useProducts } from '../../hooks/useProducts';
import { ProductForm } from './ProductForm';
import { Modal } from '../common/Modal';
import { SearchBar } from '../common/SearchBar';
import { Icon } from '../common/Icon';
import type { Product } from '../../types';

export function ProductList() {
  const {
    products,
    allProducts,
    searchTerm,
    setSearchTerm,
    categoryFilter,
    setCategoryFilter,
    showActiveOnly,
    setShowActiveOnly,
    categories,
    updateProduct,
    deleteProduct,
  } = useProducts();

  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setEditingProduct(null);
    setIsFormOpen(false);
  };

  const handleToggleActive = (product: Product) => {
    updateProduct(product.id, { isActive: !product.isActive });
  };

  const handleDelete = (product: Product) => {
    if (window.confirm(`Delete "${product.name}"? This cannot be undone.`)) {
      deleteProduct(product.id);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-3xl font-medium tracking-tight text-ink">Products</h2>
        <button onClick={() => { setEditingProduct(null); setIsFormOpen(true); }} className="btn-primary">
          <Icon name="plus" />
          Add product
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="w-full max-w-sm">
          <SearchBar value={searchTerm} onChange={setSearchTerm} placeholder="Search by name or SKU..." />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value as typeof categoryFilter)}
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
            checked={showActiveOnly}
            onChange={(e) => setShowActiveOnly(e.target.checked)}
            className="size-4 accent-crust"
          />
          Active only
        </label>
      </div>

      <div className="card overflow-x-auto">
        <table className="min-w-full">
          <thead className="border-b border-line bg-raised/60">
            <tr>
              <th className="th">Product</th>
              <th className="th">SKU</th>
              <th className="th">Category</th>
              <th className="th text-right">Price</th>
              <th className="th text-right">Stock</th>
              <th className="th">Status</th>
              <th className="th text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {products.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-12 text-center text-sm text-ink-3">
                  No products found.
                </td>
              </tr>
            ) : (
              products.map(product => {
                const isLow = product.stock <= product.lowStockThreshold;
                return (
                  <tr key={product.id} className="transition-colors duration-150 hover:bg-raised/60">
                    <td className="px-4 py-3">
                      <p className="text-sm text-ink">{product.name}</p>
                      <p className="text-xs text-ink-3">{product.description}</p>
                    </td>
                    <td className="td code text-ink-2">{product.sku}</td>
                    <td className="td text-ink-2">{product.category}</td>
                    <td className="td num text-right text-ink">${product.price.toFixed(2)}</td>
                    <td className="td num text-right">
                      <span className={isLow ? 'font-medium text-bad' : 'text-ink'}>{product.stock}</span>
                      <span className="text-xs text-ink-3"> / {product.lowStockThreshold} min</span>
                    </td>
                    <td className="td">
                      <button
                        onClick={() => handleToggleActive(product)}
                        className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-ink-2 transition-colors duration-150 hover:bg-raised"
                        title="Click to change"
                      >
                        <span className={`size-1.5 rounded-full ${product.isActive ? 'bg-good' : 'bg-ink-3'}`} aria-hidden="true" />
                        {product.isActive ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td className="td text-right whitespace-nowrap">
                      <button onClick={() => handleEdit(product)} className="btn-ghost">Edit</button>
                      <button onClick={() => handleDelete(product)} className="btn-ghost hover:text-bad">Delete</button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <p className="num text-sm text-ink-3">
        Showing {products.length} of {allProducts.length} products
      </p>

      <Modal
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        title={editingProduct ? 'Edit product' : 'Add product'}
      >
        <ProductForm product={editingProduct} onClose={handleCloseForm} />
      </Modal>
    </div>
  );
}
