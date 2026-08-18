import { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';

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
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Sales History</h2>
        <button
          onClick={exportCSV}
          className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 text-sm font-medium"
        >
          📥 Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-4">
        <div>
          <label className="block text-sm text-gray-600 mb-1">From</label>
          <input
            type="date"
            value={dateFrom}
            onChange={e => setDateFrom(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-sm text-gray-600 mb-1">To</label>
          <input
            type="date"
            value={dateTo}
            onChange={e => setDateTo(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
          />
        </div>
        <div className="flex items-end">
          <span className="text-sm text-gray-500 pb-2">
            {filteredSales.length} sale{filteredSales.length !== 1 ? 's' : ''} — Total: ${totalRevenue.toFixed(2)}
          </span>
        </div>
      </div>

      {/* Sales Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Receipt</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Items</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Payment</th>
              <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {filteredSales.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-gray-500">
                  No sales found for the selected period.
                </td>
              </tr>
            ) : (
              filteredSales.map(sale => (
                <tr key={sale.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm font-medium text-gray-900">{sale.receiptNumber}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{new Date(sale.soldAt).toLocaleString()}</td>
                  <td className="px-4 py-3 text-sm text-gray-600">{sale.items.length} item(s)</td>
                  <td className="px-4 py-3 text-sm font-medium text-green-600">${sale.total.toFixed(2)}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 capitalize">{sale.paymentMethod}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => setSelectedSale(sale.id === selectedSale ? null : sale.id)}
                      className="text-blue-600 hover:text-blue-800 text-sm"
                    >
                      {sale.id === selectedSale ? 'Hide' : 'View'}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Sale Details */}
      {detailsSale && (
        <div className="bg-white rounded-lg shadow p-4">
          <h3 className="text-lg font-semibold mb-3">Receipt #{detailsSale.receiptNumber}</h3>
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500">
                <th className="pb-2">Product</th>
                <th className="pb-2">Price</th>
                <th className="pb-2">Qty</th>
                <th className="pb-2 text-right">Line Total</th>
              </tr>
            </thead>
            <tbody>
              {detailsSale.items.map((item, i) => (
                <tr key={i}>
                  <td className="py-1">{item.productName}</td>
                  <td className="py-1">${item.unitPrice.toFixed(2)}</td>
                  <td className="py-1">{item.quantity}</td>
                  <td className="py-1 text-right">${item.lineTotal.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t">
                <td colSpan={3} className="py-2 font-medium">Subtotal</td>
                <td className="py-2 text-right">${detailsSale.subtotal.toFixed(2)}</td>
              </tr>
              {detailsSale.discount > 0 && (
                <tr className="text-red-600">
                  <td colSpan={3} className="py-1">Discount</td>
                  <td className="py-1 text-right">-${detailsSale.discount.toFixed(2)}</td>
                </tr>
              )}
              <tr className="font-bold">
                <td colSpan={3} className="py-2">Total</td>
                <td className="py-2 text-right">${detailsSale.total.toFixed(2)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </div>
  );
}
