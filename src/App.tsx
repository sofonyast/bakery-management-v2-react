import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Layout/Navbar';
import { Sidebar } from './components/Layout/Sidebar';
import { Dashboard } from './components/Dashboard/Dashboard';
import { ProductList } from './components/Products/ProductList';
import { PointOfSale } from './components/POS/PointOfSale';
import { Inventory } from './components/Inventory/Inventory';
import { ProductionTasks } from './components/Production/ProductionTasks';
import { SalesHistory } from './components/Sales/SalesHistory';

function AppContent() {
  const { state } = useApp();

  const renderView = () => {
    switch (state.currentView) {
      case 'dashboard':
        return <Dashboard />;
      case 'products':
        return <ProductList />;
      case 'pos':
        return <PointOfSale />;
      case 'inventory':
        return <Inventory />;
      case 'production':
        return <ProductionTasks />;
      case 'sales':
        return <SalesHistory />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-page">
      <Navbar />
      <div className="flex flex-1">
        <Sidebar />
        <main className="min-w-0 flex-1">
          <div className="mx-auto max-w-[1440px] px-6 py-8 lg:px-8">{renderView()}</div>
        </main>
      </div>
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
