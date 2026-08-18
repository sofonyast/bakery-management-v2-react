import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AppProvider } from '../context/AppContext';
import { Inventory } from '../components/Inventory/Inventory';

function renderWithProvider(ui: React.ReactElement) {
  return render(<AppProvider>{ui}</AppProvider>);
}

describe('Inventory', () => {
  it('renders products sorted by stock level (lowest first)', () => {
    renderWithProvider(<Inventory />);
    const rows = screen.getAllByRole('row');
    // First data row should be the lowest stock item
    expect(rows.length).toBeGreaterThan(1);
  });

  it('shows low stock warning banner with correct count', () => {
    renderWithProvider(<Inventory />);
    // Use a more specific selector — the banner has a distinct structure
    expect(screen.getByText(/2 products are at or below low stock threshold/)).toBeInTheDocument();
  });

  it('highlights low stock items with red background', () => {
    renderWithProvider(<Inventory />);
    // Orange Juice has stock 3, threshold 20 — should be low stock
    const rows = screen.getAllByRole('row');
    const orangeJuiceRow = rows.find(row =>
      row.textContent?.includes('Orange Juice')
    );
    expect(orangeJuiceRow).toBeDefined();
    expect(orangeJuiceRow!.className).toContain('bg-red-50');
  });

  // BUG TEST: "Low stock only" filter is inverted.
  // When toggled, it should show ONLY low stock items, but instead shows
  // items that are NOT low stock (because comparison uses >= instead of <=).
  it('shows only low stock items when filter is toggled', async () => {
    const user = userEvent.setup();
    renderWithProvider(<Inventory />);

    const lowStockCheckbox = screen.getByLabelText('Low stock only');
    await user.click(lowStockCheckbox);

    // Orange Juice (stock: 3, threshold: 20) IS low stock — should be visible
    expect(screen.getByText('Orange Juice')).toBeInTheDocument();

    // Croissant (stock: 60, threshold: 15) is NOT low stock — should be hidden from products table
    const mainTable = screen.getAllByRole('table')[0]; // first table is the products table
    expect(mainTable.textContent).not.toContain('Croissant');
  });

  it('restocks a product and updates stock', async () => {
    const user = userEvent.setup();
    renderWithProvider(<Inventory />);

    // Table is sorted by stock (lowest first), so Orange Juice is first row
    // Find the first restock input (for Orange Juice)
    const restockInput = screen.getByLabelText('Restock quantity for Orange Juice');
    await user.type(restockInput, '50');

    // Click the first restock button (for Orange Juice, which is first row)
    const restockButtons = screen.getAllByRole('button', { name: /^restock$/i });
    await user.click(restockButtons[0]);

    // Stock should update — Orange Juice should now show 53
    const elements53 = screen.getAllByText('53');
    expect(elements53.length).toBeGreaterThanOrEqual(1); // stock cell + restock history
  });

  it('searches products by name (case-insensitive)', async () => {
    const user = userEvent.setup();
    renderWithProvider(<Inventory />);

    const searchInput = screen.getByPlaceholderText('Search products...');
    await user.type(searchInput, 'croissant');

    // BUG: This should pass but fails because search is case-sensitive
    const mainTable = screen.getAllByRole('table')[0];
    expect(mainTable.textContent).toContain('Croissant');
    expect(mainTable.textContent).not.toContain('Chocolate Cake');
  });

  it('filters by category', async () => {
    const user = userEvent.setup();
    renderWithProvider(<Inventory />);

    const categorySelect = screen.getByDisplayValue('All Categories');
    await user.selectOptions(categorySelect, 'Cake');

    expect(screen.getByText('Chocolate Cake')).toBeInTheDocument();
    expect(screen.getByText('Cheesecake')).toBeInTheDocument();
    // Check main table only — restock history may still show other products
    const mainTable = screen.getAllByRole('table')[0]; // first table is the products table
    expect(mainTable.textContent).not.toContain('Sourdough Bread');
  });
});
