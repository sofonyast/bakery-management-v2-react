import { useApp } from '../../context/AppContext';
import type { ViewType } from '../../types';
import { Icon, type IconName } from '../common/Icon';

interface NavItem {
  id: ViewType;
  label: string;
  icon: IconName;
  roles: string[];
}

const navItems: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard', roles: ['admin', 'manager', 'cashier', 'baker'] },
  { id: 'pos', label: 'Point of sale', icon: 'cart', roles: ['admin', 'cashier'] },
  { id: 'products', label: 'Products', icon: 'tag', roles: ['admin', 'manager'] },
  { id: 'inventory', label: 'Inventory', icon: 'package', roles: ['admin', 'manager'] },
  { id: 'production', label: 'Production', icon: 'tasks', roles: ['admin', 'manager', 'baker'] },
  { id: 'sales', label: 'Sales history', icon: 'receipt', roles: ['admin', 'manager', 'cashier'] },
];

export function Sidebar() {
  const { state, setView } = useApp();
  const { currentView, currentUser } = state;

  const visibleItems = navItems.filter(item => item.roles.includes(currentUser.role));

  return (
    <aside className="sticky top-14 hidden h-[calc(100vh-56px)] w-60 shrink-0 border-r border-line bg-card px-3 py-4 md:block">
      <nav className="flex flex-col gap-0.5" aria-label="Main">
        {visibleItems.map(item => {
          const active = currentView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setView(item.id)}
              className={`flex h-9 w-full items-center gap-2.5 rounded-lg px-3 text-left text-sm transition-colors duration-150 ease-out ${
                active ? 'bg-raised font-medium text-ink' : 'text-ink-2 hover:bg-raised hover:text-ink'
              }`}
              aria-current={active ? 'page' : undefined}
            >
              <Icon name={item.icon} className={active ? 'text-crust' : 'text-ink-3'} />
              {item.label}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
