import { useState } from 'react';
import { useProducts } from '../../hooks/useProducts';
import type { Product, ProductCategory } from '../../types';

interface ProductFormProps {
  product: Product | null;
  onClose: () => void;
}

export function ProductForm({ product, onClose }: ProductFormProps) {
  const { addProduct, updateProduct } = useProducts();

  const [name, setName] = useState(product?.name ?? '');
  const [category, setCategory] = useState<ProductCategory>(product?.category ?? 'Bread');
  const [price, setPrice] = useState(String(product?.price ?? ''));
  const [stock, setStock] = useState(String(product?.stock ?? '0'));
  const [lowStockThreshold, setLowStockThreshold] = useState(String(product?.lowStockThreshold ?? '10'));
  const [description, setDescription] = useState(product?.description ?? '');
  const [isActive, setIsActive] = useState(product?.isActive ?? true);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!name.trim()) newErrors.name = 'Name is required';
    if (!price || parseFloat(price) <= 0) newErrors.price = 'Price must be greater than 0';
    if (stock === '' || parseInt(stock) < 0) newErrors.stock = 'Stock cannot be negative';
    if (parseInt(lowStockThreshold) < 0) newErrors.lowStockThreshold = 'Threshold cannot be negative';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const data = {
      name: name.trim(),
      category,
      price: parseFloat(price),
      stock: parseInt(stock),
      lowStockThreshold: parseInt(lowStockThreshold),
      description: description.trim(),
      isActive,
    };

    if (product) {
      updateProduct(product.id, data);
    } else {
      addProduct(data);
    }
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="product-name" className="block text-sm font-medium text-gray-700 mb-1">Name</label>
        <input
          id="product-name"
          type="text"
          value={name}
          onChange={e => setName(e.target.value)}
          className={`w-full border rounded-lg px-3 py-2 text-sm ${errors.name ? 'border-red-500' : 'border-gray-300'}`}
          placeholder="e.g., Sourdough Bread"
        />
        {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="product-category" className="block text-sm font-medium text-gray-700 mb-1">Category</label>
          <select
            id="product-category"
            value={category}
            onChange={e => setCategory(e.target.value as ProductCategory)}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
          >
            <option value="Bread">Bread</option>
            <option value="Pastry">Pastry</option>
            <option value="Cake">Cake</option>
            <option value="Drink">Drink</option>
            <option value="Other">Other</option>
          </select>
        </div>
        <div>
          <label htmlFor="product-price" className="block text-sm font-medium text-gray-700 mb-1">Price ($)</label>
          <input
            id="product-price"
            type="number"
            step="0.01"
            min="0"
            value={price}
            onChange={e => setPrice(e.target.value)}
            className={`w-full border rounded-lg px-3 py-2 text-sm ${errors.price ? 'border-red-500' : 'border-gray-300'}`}
          />
          {errors.price && <p className="text-red-500 text-xs mt-1">{errors.price}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="product-stock" className="block text-sm font-medium text-gray-700 mb-1">Stock</label>
          <input
            id="product-stock"
            type="number"
            min="0"
            value={stock}
            onChange={e => setStock(e.target.value)}
            className={`w-full border rounded-lg px-3 py-2 text-sm ${errors.stock ? 'border-red-500' : 'border-gray-300'}`}
          />
          {errors.stock && <p className="text-red-500 text-xs mt-1">{errors.stock}</p>}
        </div>
        <div>
          <label htmlFor="product-threshold" className="block text-sm font-medium text-gray-700 mb-1">Low Stock Threshold</label>
          <input
            id="product-threshold"
            type="number"
            min="0"
            value={lowStockThreshold}
            onChange={e => setLowStockThreshold(e.target.value)}
            className={`w-full border rounded-lg px-3 py-2 text-sm ${errors.lowStockThreshold ? 'border-red-500' : 'border-gray-300'}`}
          />
          {errors.lowStockThreshold && <p className="text-red-500 text-xs mt-1">{errors.lowStockThreshold}</p>}
        </div>
      </div>

      <div>
        <label htmlFor="product-description" className="block text-sm font-medium text-gray-700 mb-1">Description</label>
        <textarea
          id="product-description"
          value={description}
          onChange={e => setDescription(e.target.value)}
          rows={2}
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
          placeholder="Optional description..."
        />
      </div>

      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={isActive}
          onChange={e => setIsActive(e.target.checked)}
          className="rounded border-gray-300"
        />
        <span className="text-sm text-gray-700">Active (available for sale)</span>
      </label>

      <div className="flex justify-end gap-3 pt-2 border-t">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 text-sm text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-4 py-2 text-sm text-white bg-blue-600 rounded-lg hover:bg-blue-700"
        >
          {product ? 'Save Changes' : 'Add Product'}
        </button>
      </div>
    </form>
  );
}
