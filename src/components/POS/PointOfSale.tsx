import { useState, useCallback } from 'react';
import { useApp } from '../../context/AppContext';
import { SearchBar } from '../common/SearchBar';
import type { PaymentMethod } from '../../types';

export function PointOfSale() {
  const { state, cart, addToCart, updateCartQuantity, removeFromCart, clearCart, completeSale } = useApp();
  const [search, setSearch] = useState('');
  const [showReceipt, setShowReceipt] = useState(false);
  const [lastSale, setLastSale] = useState<ReturnType<typeof completeSale> | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [amountPaid, setAmountPaid] = useState('');
  const [discount, setDiscount] = useState('0');

  const activeProducts = state.products.filter(p => p.isActive);

  const filteredProducts = activeProducts.filter(p =>
    // BUG: Case-sensitive search
    search === '' || p.name.includes(search) || p.sku.includes(search)
  );

  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const discountAmount = parseFloat(discount) || 0;
  const total = subtotal - discountAmount;
  const amountPaidNum = parseFloat(amountPaid) || 0;
  const change = amountPaidNum - total;

  // BUG: updateCartQuantity captured stale cart reference in the callback.
  // When rapidly clicking + multiple times, quantity jumps incorrectly because
  // the handler references `cart` from the closure rather than the latest state.
  const handleQuantityChange = useCallback((productId: string, delta: number) => {
    const item = cart.find(i => i.product.id === productId);
    if (item) {
      const newQty = item.quantity + delta;
      updateCartQuantity(productId, newQty);
    }
  }, [cart, updateCartQuantity]);

  const handleCheckout = () => {
    if (cart.length === 0) return;
    if (paymentMethod === 'cash' && amountPaidNum < total) {
      alert('Amount paid must be at least the total.');
      return;
    }

    const sale = completeSale(paymentMethod, amountPaidNum, discountAmount);
    setLastSale(sale);
    setShowReceipt(true);
    setAmountPaid('');
    setDiscount('0');
  };

  if (showReceipt && lastSale) {
    return (
      <div className="p-6 max-w-md mx-auto">
        <div className="bg-white rounded-lg shadow p-6 space-y-4">
          <div className="text-center">
            <span className="text-4xl">🍞</span>
            <h2 className="text-xl font-bold mt-2">Sweet Crumb Bakery</h2>
            <p className="text-sm text-gray-500">123 Baker Street, Cakeville</p>
            <p className="text-sm text-gray-500">Tel: (555) 123-4567</p>
          </div>

          <hr />

          <div className="text-center">
            <p className="text-sm text-gray-600">Receipt #{lastSale.receiptNumber}</p>
            <p className="text-xs text-gray-500">{new Date(lastSale.soldAt).toLocaleString()}</p>
          </div>

          <div className="space-y-2">
            {lastSale.items.map((item, i) => (
              <div key={i} className="flex justify-between text-sm">
                <span>{item.productName} × {item.quantity}</span>
                <span>${item.lineTotal.toFixed(2)}</span>
              </div>
            ))}
          </div>

          <hr />

          <div className="space-y-1 text-sm">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>${lastSale.subtotal.toFixed(2)}</span>
            </div>
            {lastSale.discount > 0 && (
              <div className="flex justify-between text-red-600">
                <span>Discount</span>
                <span>-${lastSale.discount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-lg">
              <span>Total</span>
              <span>${lastSale.total.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Payment ({lastSale.paymentMethod})</span>
              <span>${lastSale.amountPaid.toFixed(2)}</span>
            </div>
            {lastSale.changeDue > 0 && (
              <div className="flex justify-between font-medium">
                <span>Change</span>
                <span>${lastSale.changeDue.toFixed(2)}</span>
              </div>
            )}
          </div>

          <div className="flex gap-3 pt-4">
            <button
              onClick={() => window.print()}
              className="flex-1 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 text-sm"
            >
              🖨️ Print
            </button>
            <button
              onClick={() => { setShowReceipt(false); setLastSale(null); }}
              className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
            >
              New Sale
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-4">Point of Sale</h2>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Product Grid */}
        <div className="lg:col-span-2 space-y-4">
          <SearchBar value={search} onChange={setSearch} placeholder="Search products..." />

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {filteredProducts.map(product => {
              const inCart = cart.find(i => i.product.id === product.id);
              return (
                <button
                  key={product.id}
                  onClick={() => addToCart(product)}
                  className={`p-3 rounded-lg border-2 text-left transition-all hover:shadow-md ${
                    inCart
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 bg-white hover:border-gray-300'
                  }`}
                >
                  <p className="text-sm font-medium text-gray-900 truncate">{product.name}</p>
                  <p className="text-lg font-bold text-blue-600">${product.price.toFixed(2)}</p>
                  <p className="text-xs text-gray-500">{product.stock} in stock</p>
                  {inCart && (
                    <span className="inline-block mt-1 text-xs bg-blue-500 text-white px-2 py-0.5 rounded-full">
                      ×{inCart.quantity}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Cart */}
        <div className="bg-white rounded-lg shadow p-4 space-y-4 h-fit sticky top-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Cart ({cart.reduce((s, i) => s + i.quantity, 0)} items)</h3>
            <button
              onClick={clearCart}
              className="text-sm text-red-600 hover:text-red-800"
              disabled={cart.length === 0}
            >
              Clear
            </button>
          </div>

          {cart.length === 0 ? (
            <p className="text-gray-500 text-sm text-center py-8">Click products to add to cart</p>
          ) : (
            <div className="space-y-3 max-h-60 overflow-y-auto">
              {cart.map(item => (
                <div key={item.product.id} className="flex items-center justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{item.product.name}</p>
                    <p className="text-xs text-gray-500">${item.product.price.toFixed(2)} each</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleQuantityChange(item.product.id, -1)}
                      className="w-7 h-7 flex items-center justify-center rounded bg-gray-100 hover:bg-gray-200 text-sm"
                      aria-label={`Decrease quantity of ${item.product.name}`}
                    >
                      −
                    </button>
                    <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                    <button
                      onClick={() => handleQuantityChange(item.product.id, 1)}
                      className="w-7 h-7 flex items-center justify-center rounded bg-gray-100 hover:bg-gray-200 text-sm"
                      aria-label={`Increase quantity of ${item.product.name}`}
                    >
                      +
                    </button>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">${(item.product.price * item.quantity).toFixed(2)}</p>
                    <button
                      onClick={() => removeFromCart(item.product.id)}
                      className="text-xs text-red-600 hover:text-red-800"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <hr />

          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div>
              <label className="text-sm text-gray-600">Discount ($)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={discount}
                onChange={e => setDiscount(e.target.value)}
                className="w-full border border-gray-300 rounded px-2 py-1 text-sm mt-1"
              />
            </div>
            <div className="flex justify-between font-bold text-lg">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm text-gray-600">Payment Method</label>
            <div className="flex gap-2">
              {(['cash', 'card', 'other'] as PaymentMethod[]).map(method => (
                <button
                  key={method}
                  onClick={() => setPaymentMethod(method)}
                  className={`flex-1 py-2 text-sm rounded-lg border ${
                    paymentMethod === method
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  {method.charAt(0).toUpperCase() + method.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {paymentMethod === 'cash' && (
            <div>
              <label className="text-sm text-gray-600">Amount Paid ($)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={amountPaid}
                onChange={e => setAmountPaid(e.target.value)}
                className="w-full border border-gray-300 rounded px-2 py-1 text-sm mt-1"
                placeholder="0.00"
              />
              {change > 0 && (
                <p className="text-sm text-green-600 mt-1">Change: ${change.toFixed(2)}</p>
              )}
            </div>
          )}

          <button
            onClick={handleCheckout}
            disabled={cart.length === 0}
            className="w-full py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            Complete Sale — ${total.toFixed(2)}
          </button>
        </div>
      </div>
    </div>
  );
}
