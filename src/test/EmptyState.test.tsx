import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { EmptyState } from '../components/common/EmptyState';

describe('EmptyState', () => {
  it('renders title', () => {
    render(<EmptyState title="No items found" />);
    expect(screen.getByText('No items found')).toBeInTheDocument();
  });

  it('renders description when provided', () => {
    render(
      <EmptyState
        title="No items"
        description="Try adding some items first"
      />
    );
    expect(screen.getByText('Try adding some items first')).toBeInTheDocument();
  });

  it('renders custom icon', () => {
    render(<EmptyState title="Empty" icon="🛒" />);
    expect(screen.getByText('🛒')).toBeInTheDocument();
  });

  it('renders action button when provided', async () => {
    const user = userEvent.setup();
    let clicked = false;
    render(
      <EmptyState
        title="No items"
        action={<button onClick={() => { clicked = true; }}>Add Item</button>}
      />
    );
    await user.click(screen.getByText('Add Item'));
    expect(clicked).toBe(true);
  });
});
