import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StatusBadge } from '../components/common/StatusBadge';

describe('StatusBadge', () => {
  it('renders with default gray color', () => {
    render(<StatusBadge status="Pending" />);
    expect(screen.getByText('Pending')).toBeInTheDocument();
  });

  it('renders with green color', () => {
    render(<StatusBadge status="Active" color="green" />);
    const badge = screen.getByText('Active');
    expect(badge).toHaveAttribute('data-tone', 'green');
    expect(badge.querySelector('span')).toHaveClass('bg-good');
  });

  it('renders with red color', () => {
    render(<StatusBadge status="Error" color="red" />);
    const badge = screen.getByText('Error');
    expect(badge).toHaveAttribute('data-tone', 'red');
    expect(badge.querySelector('span')).toHaveClass('bg-bad');
  });

  it('renders with yellow color', () => {
    render(<StatusBadge status="Warning" color="yellow" />);
    const badge = screen.getByText('Warning');
    expect(badge).toHaveAttribute('data-tone', 'yellow');
    expect(badge.querySelector('span')).toHaveClass('bg-warn');
  });

  it('renders with blue color', () => {
    render(<StatusBadge status="Info" color="blue" />);
    const badge = screen.getByText('Info');
    expect(badge).toHaveAttribute('data-tone', 'blue');
    expect(badge.querySelector('span')).toHaveClass('bg-crust');
  });
});
