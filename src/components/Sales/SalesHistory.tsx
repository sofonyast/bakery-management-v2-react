import { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { Icon } from '../common/Icon';

const money = (n: number) => `$${n.toFixed(2)}`;
const when = (d: Date) =>
  new Date(d).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

export function SalesHistory() {
  const { state } = useApp();
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [selectedSale, setSelectedSale] = useState<string | null>(null);

  const filteredSales = useMemo(() => {
    return [...state.sales]
      .filter(s => {
        const saleDate = new Date(s.soldAt);
        const matchesFrom = !dateFrom || saleDate >= new Date(dateFrom);
        const matchesTo = !dateTo || saleDate <= new Date(dateTo + 'T23:59:59');
        return matchesFrom && matchesTo;
      })
      .sort((a, b) => new Date(b.soldAt).getTime() - new Date(a.soldAt).getTime());
  }, [state.sales, dateFrom, dateTo]);

  const totalRevenue = filteredSales.reduce((sum, s) => sum + s.total, 0);

  const exportCSV = () => {
    const headers = ['Receipt #', 'Date', 'Items', 'Subtotal', 'Discount', 'Total', 'Payment', 'Cashier'];
    const rows = filteredSales.map(s => [
      s.receiptNumber,
      new Date(s.soldAt).toLocaleString(),
      s.items.map(i => `${i.productName} x${i.quantity}`).join('; '),
      s.subtotal.toFixed(2),
      s.discount.toFixed(2),
      s.total.toFixed(2),
      s.paymentMethod,
      s.cashierId,
    ]);
    const csv = [headers, ...rows].map(row => row.map(cell => `"${cell}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sales-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const detailsSale = selectedSale ? state.sales.find(s => s.id === selectedSale) : null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-3xl font-medium tracking-tight text-ink">Sales history</h2>
        <button onClick={exportCSV} className="btn-secondary">
          <Icon name="download" className="text-ink-3" />
          Export CSV
        </button>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <label className="space-y-1.5 text-sm text-ink-2">
          <span className="block">From</span>
          <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)} className="field w-44" />
        </label>
        <label className="space-y-1.5 text-sm text-ink-2">
          <span className="block">To</span>
          <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)} className="field w-44" />
        </label>
        <p className="pb-2 text-sm text-ink-3">
          <span className="num">{filteredSales.length}</span> sale{filteredSales.length !== 1 ? 's' : ''} ·{' '}
          <span className="num text-ink">{money(totalRevenue)}</span>
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_360px]">
        <div className="card overflow-x-auto">
          <table className="min-w-full">
            <thead className="border-b border-line bg-raised/60">
              <tr>
                <th className="th">Receipt</th>
                <th className="th">Date</th>
                <th className="th">Items</th>
                <th className="th text-right">Total</th>
                <th className="th">Payment</th>
                <th className="th text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filteredSales.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-sm text-ink-3">
                    No sales found for the selected period.
                  </td>
                </tr>
              ) : (
                filteredSales.map(sale => {
                  const open = sale.id === selectedSale;
                  return (
                    <tr
                      key={sale.id}
                      className={`transition-colors duration-150 ${open ? 'bg-crust-soft' : 'hover:bg-raised/60'}`}
                    >
                      <td className="td code text-ink">{sale.receiptNumber}</td>
                      <td className="td num text-ink-2">{when(sale.soldAt)}</td>
                      <td className="td text-ink-2">
                        {sale.items.length} item{sale.items.length !== 1 ? 's' : ''}
                      </td>
                      <td className="td num text-right text-ink">{money(sale.total)}</td>
                      <td className="td text-ink-2 capitalize">{sale.paymentMethod}</td>
                      <td className="td text-right">
                        <button onClick={() => setSelectedSale(open ? null : sale.id)} className="btn-ghost">
                          {open ? 'Hide' : 'View'}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {detailsSale && (
          <div className="h-fit bg-[#fffdf8] p-6 font-mono text-[13px] text-ink shadow-[0_8px_24px_rgba(0,0,0,0.06)]">
            <h3 className="font-sans text-base font-medium">Receipt #{detailsSale.receiptNumber}</h3>
            <p className="text-ink-3">{when(detailsSale.soldAt)}</p>
            <div className="tape my-4" />
            <table className="min-w-full">
              <thead>
                <tr className="text-left text-ink-3">
                  <th className="pb-2 font-normal">Product</th>
                  <th className="pb-2 text-right font-normal">Price</th>
                  <th className="pb-2 text-right font-normal">Qty</th>
                  <th className="pb-2 text-right font-normal">Line total</th>
                </tr>
              </thead>
              <tbody>
                {detailsSale.items.map((item, i) => (
                  <tr key={i}>
                    <td className="py-1 pr-2">{item.productName}</td>
                    <td className="py-1 text-right tabular-nums">{money(item.unitPrice)}</td>
                    <td className="py-1 text-right tabular-nums">{item.quantity}</td>
                    <td className="py-1 text-right tabular-nums">{money(item.lineTotal)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan={4}><div className="tape my-3" /></td>
                </tr>
                <tr>
                  <td colSpan={3} className="py-1">Subtotal</td>
                  <td className="py-1 text-right tabular-nums">{money(detailsSale.subtotal)}</td>
                </tr>
                {detailsSale.discount > 0 && (
                  <tr>
                    <td colSpan={3} className="py-1">Discount</td>
                    <td className="py-1 text-right tabular-nums">-{money(detailsSale.discount)}</td>
                  </tr>
                )}
                <tr className="text-[15px] font-medium">
                  <td colSpan={3} className="py-1">Total</td>
                  <td className="py-1 text-right tabular-nums">{money(detailsSale.total)}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
