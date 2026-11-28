import { useApp } from '../../context/AppContext';
import { Icon } from '../common/Icon';

export function Navbar() {
  const { state } = useApp();
  const { currentUser } = state;
  const role = currentUser.role.charAt(0).toUpperCase() + currentUser.role.slice(1);

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-card px-6">
      <div className="flex items-center gap-2 text-crust">
        <Icon name="loaf" size={20} />
        <h1 className="text-base font-semibold text-ink">Sweet Crumb Bakery</h1>
      </div>
      <div className="flex items-center gap-3">
        <div className="text-right leading-tight">
          <p className="text-sm font-medium text-ink">{currentUser.name}</p>
          <p className="text-xs text-ink-3">{role}</p>
        </div>
        <span className="grid size-8 place-items-center rounded-full bg-raised text-xs font-medium text-ink-2">
          {currentUser.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
        </span>
      </div>
    </header>
  );
}
