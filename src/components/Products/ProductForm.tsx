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
        <label htmlFor="product-name" className="mb-1.5 block text-sm text-ink-2">Name</label>
        <input
          id="product-name"
          type="text"
          value={name}
          onChange={e => setName(e.target.value)}
          className={`field ${errors.name ? 'border-bad' : ''}`}
          placeholder="Sourdough bread"
        />
        {errors.name && <p className="mt-1 text-xs text-bad">{errors.name}</p>}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="product-category" className="mb-1.5 block text-sm text-ink-2">Category</label>
          <select
            id="product-category"
            value={category}
            onChange={e => setCategory(e.target.value as ProductCategory)}
            className="field"
          >
            <option value="Bread">Bread</option>
            <option value="Pastry">Pastry</option>
            <option value="Cake">Cake</option>
            <option value="Drink">Drink</option>
            <option value="Other">Other</option>
          </select>
        </div>
        <div>
          <label htmlFor="product-price" className="mb-1.5 block text-sm text-ink-2">Price ($)</label>
          <input
            id="product-price"
            type="number"
            step="0.01"
            min="0"
            value={price}
            onChange={e => setPrice(e.target.value)}
            className={`field num ${errors.price ? 'border-bad' : ''}`}
          />
          {errors.price && <p className="mt-1 text-xs text-bad">{errors.price}</p>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="product-stock" className="mb-1.5 block text-sm text-ink-2">Stock</label>
          <input
            id="product-stock"
            type="number"
            min="0"
            value={stock}
            onChange={e => setStock(e.target.value)}
            className={`field num ${errors.stock ? 'border-bad' : ''}`}
          />
          {errors.stock && <p className="mt-1 text-xs text-bad">{errors.stock}</p>}
        </div>
        <div>
          <label htmlFor="product-threshold" className="mb-1.5 block text-sm text-ink-2">Low stock threshold</label>
          <input
            id="product-threshold"
            type="number"
            min="0"
            value={lowStockThreshold}
            onChange={e => setLowStockThreshold(e.target.value)}
            className={`field num ${errors.lowStockThreshold ? 'border-bad' : ''}`}
          />
          {errors.lowStockThreshold && <p className="mt-1 text-xs text-bad">{errors.lowStockThreshold}</p>}
        </div>
      </div>

      <div>
        <label htmlFor="product-description" className="mb-1.5 block text-sm text-ink-2">Description</label>
        <textarea
          id="product-description"
          value={description}
          onChange={e => setDescription(e.target.value)}
          rows={2}
          className="field h-auto py-2"
          placeholder="Optional"
        />
      </div>

      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={isActive}
          onChange={e => setIsActive(e.target.checked)}
          className="size-4 accent-crust"
        />
        <span className="text-sm text-ink-2">Active (available for sale)</span>
      </label>

      <div className="-mx-5 mt-2 flex justify-end gap-2 border-t border-line px-5 pt-4">
        <button
          type="button"
          onClick={onClose}
          className="btn-secondary"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="btn-primary"
        >
          {product ? 'Save changes' : 'Add product'}
        </button>
      </div>
    </form>
  );
}
