import { useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { Icon } from '../common/Icon';
import { StatusBadge } from '../common/StatusBadge';

const money = (n: number) => `$${n.toFixed(2)}`;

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

  const lowStockItems = useMemo(() =>
    products.filter(p => p.stock <= p.lowStockThreshold && p.isActive),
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
  const weekTotal = chartData.reduce((sum, d) => sum + d.amount, 0);

  const stats = [
    { label: "Today's Sales", value: String(todaySales.length), note: 'Receipts since midnight' },
    { label: "Today's Revenue", value: money(todayRevenue), note: 'After discounts' },
    { label: 'Total Revenue', value: money(totalRevenue), note: `${sales.length} sales on record` },
    { label: 'Pending Tasks', value: String(pendingTasks.length), note: 'Not marked ready' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-baseline justify-between gap-4">
        <h2 className="text-3xl font-medium tracking-tight text-ink">Dashboard</h2>
        <p className="text-sm text-ink-3">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(stat => (
          <div key={stat.label} className="card p-5">
            <p className="text-sm text-ink-2">{stat.label}</p>
            <p className="num mt-2 text-[28px] leading-none font-medium text-ink">{stat.value}</p>
            <p className="mt-2 text-xs text-ink-3">{stat.note}</p>
          </div>
        ))}
      </div>

      {lowStockItems.length > 0 && (
        <div className="card flex flex-wrap items-center gap-x-6 gap-y-2 px-5 py-4">
          <p className="flex items-center gap-2 text-sm font-medium text-ink">
            <Icon name="alert" className="text-warn" />
            {lowStockItems.length} item{lowStockItems.length !== 1 ? 's' : ''} need restocking
          </p>
          <ul className="flex flex-wrap gap-x-6 gap-y-1">
            {lowStockItems.map(item => (
              <li key={item.id} className="text-sm text-ink-2">
                {item.name} <span className="num text-ink-3">({item.stock}/{item.lowStockThreshold})</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="card p-6">
        <div className="flex items-baseline justify-between gap-4">
          <h3 className="text-base font-medium text-ink">Last 7 Days Revenue</h3>
          <p className="text-sm text-ink-3">
            <span className="num text-ink">{money(weekTotal)}</span> this week
          </p>
        </div>
        <div className="relative mt-6 h-64">
          <div className="pointer-events-none absolute inset-x-0 top-6 bottom-6 flex flex-col justify-between" aria-hidden="true">
            {[0, 1, 2, 3].map(i => <div key={i} className="border-t border-line" />)}
          </div>
          <div className="relative flex h-full items-end gap-3">
            {chartData.map((day, i) => {
              const isToday = i === chartData.length - 1;
              return (
                <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                  <span className={`num text-xs ${isToday ? 'text-crust' : 'text-ink-3'}`}>${day.amount.toFixed(0)}</span>
                  <div
                    className={`w-full max-w-14 rounded-t-md ${isToday ? 'bg-crust' : 'bg-ink/10'}`}
                    style={{ height: `calc((100% - 56px) * ${day.amount / maxChartAmount})`, minHeight: day.amount > 0 ? '4px' : '1px' }}
                  />
                  <span className={`text-xs ${isToday ? 'font-medium text-ink' : 'text-ink-3'}`}>
                    {isToday ? 'Today' : day.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {isCashier && (
        <div className="card p-5">
          <h3 className="text-base font-medium text-ink">Your sales today</h3>
          <p className="num mt-2 text-[28px] leading-none font-medium text-ink">
            {money(cashierSales.reduce((s, sale) => s + sale.total, 0))}
          </p>
          <p className="mt-2 text-xs text-ink-3">
            {cashierSales.length} sale{cashierSales.length !== 1 ? 's' : ''}
          </p>
        </div>
      )}

      {isBaker && (
        <div className="card p-5">
          <h3 className="text-base font-medium text-ink">Your production tasks</h3>
          {bakerTasks.length === 0 ? (
            <p className="mt-2 text-sm text-ink-2">No pending tasks assigned to you.</p>
          ) : (
            <ul className="mt-3 divide-y divide-line">
              {bakerTasks.map(task => (
                <li key={task.id} className="flex h-11 items-center justify-between text-sm">
                  <span className="text-ink">
                    {task.productName} <span className="num text-ink-3">× {task.quantity}</span>
                  </span>
                  <StatusBadge
                    status={task.status === 'pending' ? 'Pending' : 'In progress'}
                    color={task.status === 'pending' ? 'yellow' : 'blue'}
                  />
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="card overflow-hidden">
        <h3 className="px-5 pt-5 pb-3 text-base font-medium text-ink">Recent Sales</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="border-y border-line bg-raised/60">
              <tr>
                <th className="th">Receipt</th>
                <th className="th">Items</th>
                <th className="th text-right">Total</th>
                <th className="th text-right">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {recentSales.map(sale => (
                <tr key={sale.id}>
                  <td className="td code text-ink">{sale.receiptNumber}</td>
                  <td className="td text-ink-2">
                    {sale.items.length} item{sale.items.length !== 1 ? 's' : ''}
                  </td>
                  <td className="td num text-right text-ink">{money(sale.total)}</td>
                  <td className="td num text-right text-ink-3">
                    {new Date(sale.soldAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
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
