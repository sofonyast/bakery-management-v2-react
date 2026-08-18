import { useApp } from '../../context/AppContext';
import type { ViewType } from '../../types';

interface NavItem {
  id: ViewType;
  label: string;
  icon: string;
  roles: string[];
}

const navItems: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: '📊', roles: ['admin', 'manager', 'cashier', 'baker'] },
  { id: 'products', label: 'Products', icon: '🧁', roles: ['admin', 'manager'] },
  { id: 'pos', label: 'Point of Sale', icon: '🛒', roles: ['admin', 'cashier'] },
  { id: 'inventory', label: 'Inventory', icon: '📦', roles: ['admin', 'manager'] },
  { id: 'production', label: 'Production', icon: '🏭', roles: ['admin', 'manager', 'baker'] },
  { id: 'sales', label: 'Sales History', icon: '📈', roles: ['admin', 'manager', 'cashier'] },
];

export function Sidebar() {
  const { state, setView } = useApp();
  const { currentView, currentUser } = state;

  const visibleItems = navItems.filter(item => item.roles.includes(currentUser.role));

  return (
    <aside className="w-64 bg-gray-900 text-white min-h-screen p-4">
      <nav className="space-y-1">
        {visibleItems.map(item => (
          <button
            key={item.id}
            onClick={() => setView(item.id)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left text-sm font-medium transition-colors ${
              currentView === item.id
                ? 'bg-blue-600 text-white'
                : 'text-gray-300 hover:bg-gray-800 hover:text-white'
            }`}
            aria-current={currentView === item.id ? 'page' : undefined}
          >
            <span className="text-lg">{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>
    </aside>
  );
}
