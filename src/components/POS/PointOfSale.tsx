import { useState, useCallback } from 'react';
import { useApp } from '../../context/AppContext';
import { SearchBar } from '../common/SearchBar';
import { Icon } from '../common/Icon';
import type { PaymentMethod } from '../../types';

const money = (n: number) => `$${n.toFixed(2)}`;

function Row({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={`flex justify-between ${strong ? 'text-base font-medium text-ink' : 'text-sm text-ink-2'}`}>
      <span>{label}</span>
      <span className="num">{value}</span>
    </div>
  );
}

export function PointOfSale() {
  const { state, cart, addToCart, changeCartQuantity, removeFromCart, clearCart, completeSale } = useApp();
  const [search, setSearch] = useState('');
  const [showReceipt, setShowReceipt] = useState(false);
  const [lastSale, setLastSale] = useState<ReturnType<typeof completeSale> | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash');
  const [amountPaid, setAmountPaid] = useState('');
  const [discount, setDiscount] = useState('0');

  const activeProducts = state.products.filter(p => p.isActive);
  const term = search.trim().toLowerCase();

  const filteredProducts = activeProducts.filter(p =>
    term === '' || p.name.toLowerCase().includes(term) || p.sku.toLowerCase().includes(term)
  );

  const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const discountAmount = parseFloat(discount) || 0;
  const total = subtotal - discountAmount;
  const amountPaidNum = parseFloat(amountPaid) || 0;
  const change = amountPaidNum - total;

  const handleQuantityChange = useCallback((productId: string, delta: number) => {
    changeCartQuantity(productId, delta);
  }, [changeCartQuantity]);

  const handleCheckout = () => {
    if (cart.length === 0) return;
    if (paymentMethod === 'cash' && amountPaidNum < total) {
      alert('Amount paid must be at least the total.');
      return;
    }

    // Card and other payments are taken for the exact total.
    const paid = paymentMethod === 'cash' ? amountPaidNum : total;
    const sale = completeSale(paymentMethod, paid, discountAmount);
    setLastSale(sale);
    setShowReceipt(true);
    setAmountPaid('');
    setDiscount('0');
  };

  if (showReceipt && lastSale) {
    return (
      <div className="flex flex-col items-center gap-6 py-4">
        {/* The receipt: a paper slip with a torn edge, set in the till's mono type */}
        <div className="w-full max-w-sm bg-[#fffdf8] px-8 pt-8 pb-10 font-mono text-[13px] text-ink shadow-[0_8px_24px_rgba(0,0,0,0.08)] [mask:conic-gradient(from_-45deg_at_bottom,#0000,#000_1deg_89deg,#0000_90deg)_50%/12px_100%]">
          <div className="text-center">
            <Icon name="loaf" size={24} className="mx-auto text-crust" />
            <h2 className="mt-2 font-sans text-base font-semibold">Sweet Crumb Bakery</h2>
            <p className="mt-1 text-ink-3">123 Baker Street, Cakeville</p>
            <p className="text-ink-3">Tel: (555) 123-4567</p>
          </div>

          <div className="tape my-5" />

          <div className="flex justify-between text-ink-2">
            <span>Receipt #{lastSale.receiptNumber}</span>
            <span>{new Date(lastSale.soldAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}</span>
          </div>
          <p className="text-ink-3">{new Date(lastSale.soldAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>

          <div className="mt-4 space-y-1.5">
            {lastSale.items.map((item, i) => (
              <div key={i} className="flex justify-between gap-4">
                <span>{item.productName} × {item.quantity}</span>
                <span className="tabular-nums">{money(item.lineTotal)}</span>
              </div>
            ))}
          </div>

          <div className="tape my-5" />

          <div className="space-y-1.5">
            <div className="flex justify-between"><span>Subtotal</span><span>{money(lastSale.subtotal)}</span></div>
            {lastSale.discount > 0 && (
              <div className="flex justify-between"><span>Discount</span><span>-{money(lastSale.discount)}</span></div>
            )}
            <div className="flex justify-between text-[15px] font-medium"><span>Total</span><span>{money(lastSale.total)}</span></div>
            <div className="flex justify-between text-ink-2">
              <span className="capitalize">Paid ({lastSale.paymentMethod})</span>
              <span>{money(lastSale.amountPaid)}</span>
            </div>
            {lastSale.changeDue > 0 && (
              <div className="flex justify-between text-ink-2"><span>Change</span><span>{money(lastSale.changeDue)}</span></div>
            )}
          </div>

          <p className="mt-6 text-center text-ink-3">Thank you</p>
        </div>

        <div className="flex w-full max-w-sm gap-3">
          <button onClick={() => window.print()} className="btn-secondary flex-1">
            <Icon name="printer" className="text-ink-3" />
            Print
          </button>
          <button onClick={() => { setShowReceipt(false); setLastSale(null); }} className="btn-primary flex-1">
            New Sale
          </button>
        </div>
      </div>
    );
  }

  const itemCount = cart.reduce((s, i) => s + i.quantity, 0);

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-medium tracking-tight text-ink">Point of sale</h2>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          <SearchBar value={search} onChange={setSearch} placeholder="Search products..." />

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
            {filteredProducts.map(product => {
              const inCart = cart.find(i => i.product.id === product.id);
              return (
                <button
                  key={product.id}
                  onClick={() => addToCart(product)}
                  className={`relative flex h-28 flex-col justify-between rounded-xl border p-4 text-left transition-colors duration-150 ease-out ${
                    inCart ? 'border-crust bg-crust-soft' : 'border-line bg-card hover:bg-raised'
                  }`}
                >
                  <span className="pr-8 text-sm font-medium text-ink">{product.name}</span>
                  <span>
                    <span className="num block text-base text-ink">{money(product.price)}</span>
                    <span className="num block text-xs text-ink-3">{product.stock} in stock</span>
                  </span>
                  {inCart && (
                    <span className="num absolute top-3 right-3 grid h-6 min-w-6 place-items-center rounded-md bg-crust px-1.5 text-xs text-white">
                      {inCart.quantity}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="card h-fit space-y-5 p-5 lg:sticky lg:top-20">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-medium text-ink">Cart ({itemCount} items)</h3>
            <button onClick={clearCart} className="btn-ghost" disabled={cart.length === 0}>
              Clear
            </button>
          </div>

          {cart.length === 0 ? (
            <p className="py-8 text-center text-sm text-ink-3">Click products to add to cart</p>
          ) : (
            <div className="max-h-72 space-y-3 overflow-y-auto">
              {cart.map(item => (
                <div key={item.product.id} className="flex items-center gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm text-ink">{item.product.name}</p>
                    <p className="num text-xs text-ink-3">{money(item.product.price)} each</p>
                  </div>
                  <div className="flex items-center rounded-lg border border-line-strong">
                    <button
                      onClick={() => handleQuantityChange(item.product.id, -1)}
                      className="grid size-7 place-items-center text-ink-2 transition-colors duration-150 hover:text-ink"
                      aria-label={`Decrease quantity of ${item.product.name}`}
                    >
                      <Icon name="minus" size={14} />
                    </button>
                    <span className="num w-6 text-center text-sm text-ink">{item.quantity}</span>
                    <button
                      onClick={() => handleQuantityChange(item.product.id, 1)}
                      className="grid size-7 place-items-center text-ink-2 transition-colors duration-150 hover:text-ink"
                      aria-label={`Increase quantity of ${item.product.name}`}
                    >
                      <Icon name="plus" size={14} />
                    </button>
                  </div>
                  <div className="w-16 text-right">
                    <p className="num text-sm text-ink">{money(item.product.price * item.quantity)}</p>
                    <button
                      onClick={() => removeFromCart(item.product.id)}
                      className="text-xs text-ink-3 transition-colors duration-150 hover:text-bad"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="tape" />

          <div className="space-y-3">
            <Row label="Subtotal" value={money(subtotal)} />
            <label className="flex items-center justify-between gap-4 text-sm text-ink-2">
              Discount ($)
              <input
                type="number"
                min="0"
                step="0.01"
                value={discount}
                onChange={e => setDiscount(e.target.value)}
                className="field num w-28 text-right"
              />
            </label>
            <Row label="Total" value={money(total)} strong />
          </div>

          <div className="space-y-2">
            <p className="text-sm text-ink-2">Payment method</p>
            <div className="grid grid-cols-3 gap-1 rounded-lg bg-raised p-1">
              {(['cash', 'card', 'other'] as PaymentMethod[]).map(method => (
                <button
                  key={method}
                  onClick={() => setPaymentMethod(method)}
                  className={`h-8 rounded-md text-sm transition-colors duration-150 ${
                    paymentMethod === method
                      ? 'bg-card font-medium text-ink shadow-[0_1px_2px_rgba(0,0,0,0.06)]'
                      : 'text-ink-2 hover:text-ink'
                  }`}
                >
                  {method.charAt(0).toUpperCase() + method.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {paymentMethod === 'cash' && (
            <label className="block space-y-2 text-sm text-ink-2">
              Amount paid ($)
              <input
                type="number"
                min="0"
                step="0.01"
                value={amountPaid}
                onChange={e => setAmountPaid(e.target.value)}
                className="field num"
                placeholder="0.00"
              />
              {change > 0 && <span className="num block text-sm text-ink">Change {money(change)}</span>}
            </label>
          )}

          <button onClick={handleCheckout} disabled={cart.length === 0} className="btn-primary h-11 w-full">
            Complete sale · <span className="num">{money(total)}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
