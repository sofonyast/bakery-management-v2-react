import { useMemo } from 'react';
import { useApp } from '../../context/AppContext';

export function Dashboard() {
  const { state } = useApp();
  const { sales, products, productionTasks, currentUser } = state;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const todaySales = useMemo(() =>
    sales.filter(s => new Date(s.soldAt) >= today),
    [sales]
  );

  const todayRevenue = useMemo(() =>
    todaySales.reduce((sum, s) => sum + s.total, 0),
    [todaySales]
  );

  const totalRevenue = useMemo(() =>
    sales.reduce((sum, s) => sum + s.total, 0),
    [sales]
  );

  const pendingTasks = useMemo(() =>
    productionTasks.filter(t => t.status !== 'ready'),
    [productionTasks]
  );

  // BUG: Low stock comparison uses >= instead of <=
  // Items AT or BELOW threshold should be highlighted, but this shows items ABOVE threshold
  const lowStockItems = useMemo(() =>
    products.filter(p => p.stock >= p.lowStockThreshold && p.isActive),
    [products]
  );

  const recentSales = useMemo(() =>
    [...sales].sort((a, b) => new Date(b.soldAt).getTime() - new Date(a.soldAt).getTime()).slice(0, 5),
    [sales]
  );

  const isCashier = currentUser.role === 'cashier';
  const isBaker = currentUser.role === 'baker';

  const cashierSales = useMemo(() =>
    todaySales.filter(s => s.cashierId === currentUser.id),
    [todaySales, currentUser.id]
  );

  const bakerTasks = useMemo(() =>
    productionTasks.filter(t => t.assignedTo === currentUser.id && t.status !== 'ready'),
    [productionTasks, currentUser.id]
  );

  // Last 7 days data for chart
  const chartData = useMemo(() => {
    const days: { label: string; amount: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);
      const dayTotal = sales
        .filter(s => {
          const d = new Date(s.soldAt);
          return d >= date && d < nextDate;
        })
        .reduce((sum, s) => sum + s.total, 0);
      days.push({
        label: date.toLocaleDateString('en-US', { weekday: 'short' }),
        amount: dayTotal,
      });
    }
    return days;
  }, [sales]);

  const maxChartAmount = Math.max(...chartData.map(d => d.amount), 1);

  return (
    <div className="p-6 space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-sm text-gray-500">Today's Sales</p>
          <p className="text-2xl font-bold text-gray-900">{todaySales.length}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-sm text-gray-500">Today's Revenue</p>
          <p className="text-2xl font-bold text-green-600">${todayRevenue.toFixed(2)}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-sm text-gray-500">Total Revenue</p>
          <p className="text-2xl font-bold text-blue-600">${totalRevenue.toFixed(2)}</p>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
          <p className="text-sm text-gray-500">Pending Tasks</p>
          <p className="text-2xl font-bold text-orange-600">{pendingTasks.length}</p>
        </div>
      </div>

      {/* Low Stock Alert */}
      {lowStockItems.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center gap-2">
            <span className="text-red-600">⚠️</span>
            <p className="text-sm font-medium text-red-800">
              Low Stock Alert — {lowStockItems.length} item{lowStockItems.length !== 1 ? 's' : ''} need restocking
            </p>
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {lowStockItems.map(item => (
              <span key={item.id} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                {item.name} ({item.stock}/{item.lowStockThreshold})
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Sales Chart */}
      <div className="bg-white rounded-lg shadow p-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Last 7 Days Revenue</h3>
        <div className="flex items-end gap-2 h-40">
          {chartData.map((day, i) => (
            <div key={i} className="flex-1 flex flex-col items-center gap-1">
              <span className="text-xs text-gray-500">${day.amount.toFixed(0)}</span>
              <div
                className="w-full bg-blue-500 rounded-t"
                style={{ height: `${(day.amount / maxChartAmount) * 100}%`, minHeight: day.amount > 0 ? '4px' : '0' }}
              />
              <span className="text-xs text-gray-600">{day.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Role-specific sections */}
      {isCashier && (
        <div className="bg-white rounded-lg shadow p-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Your Sales Today</h3>
          <p className="text-3xl font-bold text-green-600">
            {cashierSales.length} sale{cashierSales.length !== 1 ? 's' : ''} — ${cashierSales.reduce((s, sale) => s + sale.total, 0).toFixed(2)}
          </p>
        </div>
      )}

      {isBaker && (
        <div className="bg-white rounded-lg shadow p-4">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Your Production Tasks</h3>
          {bakerTasks.length === 0 ? (
            <p className="text-gray-500">No pending tasks assigned to you.</p>
          ) : (
            <ul className="space-y-2">
              {bakerTasks.map(task => (
                <li key={task.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                  <span>{task.productName} × {task.quantity}</span>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    task.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : 'bg-blue-100 text-blue-800'
                  }`}>
                    {task.status.replace('_', ' ')}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Recent Sales */}
      <div className="bg-white rounded-lg shadow p-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Sales</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead>
              <tr>
                <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Receipt</th>
                <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Items</th>
                <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {recentSales.map(sale => (
                <tr key={sale.id}>
                  <td className="px-3 py-2 text-sm font-medium text-gray-900">{sale.receiptNumber}</td>
                  <td className="px-3 py-2 text-sm text-gray-600">{sale.items.length} item(s)</td>
                  <td className="px-3 py-2 text-sm font-medium text-green-600">${sale.total.toFixed(2)}</td>
                  <td className="px-3 py-2 text-sm text-gray-500">
                    {new Date(sale.soldAt).toLocaleTimeString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
