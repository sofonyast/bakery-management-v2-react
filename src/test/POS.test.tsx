import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AppProvider } from '../context/AppContext';
import { PointOfSale } from '../components/POS/PointOfSale';

function renderWithProvider(ui: React.ReactElement) {
  return render(<AppProvider>{ui}</AppProvider>);
}

describe('PointOfSale', () => {
  it('renders product grid', () => {
    renderWithProvider(<PointOfSale />);
    expect(screen.getByText('Sourdough Bread')).toBeInTheDocument();
    expect(screen.getByText('$5.99')).toBeInTheDocument();
  });

  it('adds product to cart when clicked', async () => {
    const user = userEvent.setup();
    renderWithProvider(<PointOfSale />);

    const productButton = screen.getByText('Sourdough Bread').closest('button')!;
    await user.click(productButton);

    expect(screen.getByText('Cart (1 items)')).toBeInTheDocument();
  });

  it('increments quantity when clicking same product twice', async () => {
    const user = userEvent.setup();
    renderWithProvider(<PointOfSale />);

    const productButton = screen.getByText('Sourdough Bread').closest('button')!;
    await user.click(productButton);
    await user.click(productButton);

    expect(screen.getByText('Cart (2 items)')).toBeInTheDocument();
  });

  // BUG TEST: Case-sensitive search in POS
  it('finds products with case-insensitive search', async () => {
    const user = userEvent.setup();
    renderWithProvider(<PointOfSale />);

    const searchInput = screen.getByPlaceholderText('Search products...');
    await user.type(searchInput, 'croissant');

    // Should find "Croissant" despite lowercase search
    expect(screen.getByText('Croissant')).toBeInTheDocument();
  });

  it('shows empty cart message initially', () => {
    renderWithProvider(<PointOfSale />);
    expect(screen.getByText('Click products to add to cart')).toBeInTheDocument();
  });

  it('removes item from cart', async () => {
    const user = userEvent.setup();
    renderWithProvider(<PointOfSale />);

    // Add item
    await user.click(screen.getByText('Sourdough Bread').closest('button')!);
    expect(screen.getByText('Cart (1 items)')).toBeInTheDocument();

    // Remove item
    const removeButton = screen.getByText('Remove');
    await user.click(removeButton);
    expect(screen.getByText('Click products to add to cart')).toBeInTheDocument();
  });

  it('completes a sale with cash payment', async () => {
    const user = userEvent.setup();
    renderWithProvider(<PointOfSale />);

    // Add item
    await user.click(screen.getByText('Sourdough Bread').closest('button')!);

    // Enter amount
    const amountInput = screen.getByPlaceholderText('0.00');
    await user.type(amountInput, '10');

    // Complete sale
    const saleButton = screen.getByRole('button', { name: /complete sale/i });
    await user.click(saleButton);

    // Should show receipt
    expect(screen.getByText(/receipt/i)).toBeInTheDocument();
    expect(screen.getByText('New Sale')).toBeInTheDocument();
  });
});
