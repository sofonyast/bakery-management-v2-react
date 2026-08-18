import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AppProvider } from '../context/AppContext';
import { Dashboard } from '../components/Dashboard/Dashboard';

function renderWithProvider(ui: React.ReactElement) {
  return render(<AppProvider>{ui}</AppProvider>);
}

describe('Dashboard', () => {
  it('renders the dashboard title', () => {
    renderWithProvider(<Dashboard />);
    expect(screen.getByRole('heading', { name: /dashboard/i })).toBeInTheDocument();
  });

  it('shows today\'s sales count', () => {
    renderWithProvider(<Dashboard />);
    expect(screen.getByText("Today's Sales")).toBeInTheDocument();
  });

  it('shows total revenue', () => {
    renderWithProvider(<Dashboard />);
    expect(screen.getByText('Total Revenue')).toBeInTheDocument();
  });

  it('shows pending production tasks count', () => {
    renderWithProvider(<Dashboard />);
    expect(screen.getByText('Pending Tasks')).toBeInTheDocument();
  });

  it('shows recent sales table', () => {
    renderWithProvider(<Dashboard />);
    expect(screen.getByText('Recent Sales')).toBeInTheDocument();
    expect(screen.getByText('R-0001')).toBeInTheDocument();
  });

  // BUG TEST: Low stock alert shows items ABOVE threshold instead of BELOW.
  // Orange Juice (stock: 3, threshold: 20) and Carrot Cake (stock: 4, threshold: 5)
  // should trigger low stock alerts, but the current implementation shows items
  // where stock >= threshold (the opposite condition).
  it('shows low stock alerts for items at or below threshold', () => {
    renderWithProvider(<Dashboard />);

    // Orange Juice should be flagged as low stock
    expect(screen.getByText(/Orange Juice/)).toBeInTheDocument();
    // Carrot Cake (stock 4, threshold 5) should be flagged too
    expect(screen.getByText(/Carrot Cake/)).toBeInTheDocument();
    // Coffee (stock 200) should NOT be in low stock alert
    expect(screen.queryByText(/Coffee.*200\/50/)).not.toBeInTheDocument();
  });

  it('renders the 7-day sales chart', () => {
    renderWithProvider(<Dashboard />);
    expect(screen.getByText('Last 7 Days Revenue')).toBeInTheDocument();
  });
});
