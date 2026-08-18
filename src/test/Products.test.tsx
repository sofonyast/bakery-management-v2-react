import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AppProvider } from '../context/AppContext';
import { ProductList } from '../components/Products/ProductList';

function renderWithProvider(ui: React.ReactElement) {
  return render(<AppProvider>{ui}</AppProvider>);
}

describe('ProductList', () => {
  it('renders all products initially', () => {
    renderWithProvider(<ProductList />);
    expect(screen.getByText('Sourdough Bread')).toBeInTheDocument();
    expect(screen.getByText('Croissant')).toBeInTheDocument();
    expect(screen.getByText('Chocolate Cake')).toBeInTheDocument();
  });

  it('filters products by category', async () => {
    const user = userEvent.setup();
    renderWithProvider(<ProductList />);

    const categorySelect = screen.getByDisplayValue('All Categories');
    await user.selectOptions(categorySelect, 'Bread');

    expect(screen.getByText('Sourdough Bread')).toBeInTheDocument();
    expect(screen.getByText('Whole Wheat Bread')).toBeInTheDocument();
    expect(screen.getByText('Baguette')).toBeInTheDocument();
    expect(screen.queryByText('Croissant')).not.toBeInTheDocument();
  });

  // BUG TEST: This test exposes the case-sensitive search bug.
  // The search for "sourdough" should find "Sourdough Bread" because
  // product searches should be case-insensitive.
  it('finds products with case-insensitive search', async () => {
    const user = userEvent.setup();
    renderWithProvider(<ProductList />);

    const searchInput = screen.getByPlaceholderText('Search by name or SKU...');
    await user.type(searchInput, 'sourdough');

    // This SHOULD pass but FAILS because search is case-sensitive
    expect(screen.getByText('Sourdough Bread')).toBeInTheDocument();
  });

  it('finds products by SKU', async () => {
    const user = userEvent.setup();
    renderWithProvider(<ProductList />);

    const searchInput = screen.getByPlaceholderText('Search by name or SKU...');
    await user.type(searchInput, 'PST-001');

    expect(screen.getByText('Croissant')).toBeInTheDocument();
  });

  it('shows message when no products match', async () => {
    const user = userEvent.setup();
    renderWithProvider(<ProductList />);

    const searchInput = screen.getByPlaceholderText('Search by name or SKU...');
    await user.type(searchInput, 'xyznonexistent');

    expect(screen.getByText('No products found.')).toBeInTheDocument();
  });
});
