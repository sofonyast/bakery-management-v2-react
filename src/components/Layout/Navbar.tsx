import { useApp } from '../../context/AppContext';

export function Navbar() {
  const { state } = useApp();
  const { currentUser } = state;

  const roleColors: Record<string, string> = {
    admin: 'bg-red-100 text-red-800',
    manager: 'bg-blue-100 text-blue-800',
    cashier: 'bg-green-100 text-green-800',
    baker: 'bg-yellow-100 text-yellow-800',
  };

  return (
    <nav className="bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <span className="text-2xl">🍞</span>
        <h1 className="text-xl font-bold text-gray-900">Sweet Crumb Bakery</h1>
      </div>
      <div className="flex items-center gap-4">
        <div className="text-right">
          <p className="text-sm font-medium text-gray-900">{currentUser.name}</p>
          <span className={`inline-block text-xs px-2 py-0.5 rounded-full font-medium ${roleColors[currentUser.role]}`}>
            {currentUser.role.charAt(0).toUpperCase() + currentUser.role.slice(1)}
          </span>
        </div>
      </div>
    </nav>
  );
}
