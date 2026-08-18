import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Modal } from '../components/common/Modal';

describe('Modal', () => {
  const defaultProps = {
    isOpen: true,
    onClose: () => {},
    title: 'Test Modal',
    children: <p>Modal content here</p>,
  };

  it('renders when open', () => {
    render(<Modal {...defaultProps} />);
    expect(screen.getByText('Test Modal')).toBeInTheDocument();
    expect(screen.getByText('Modal content here')).toBeInTheDocument();
  });

  it('does not render when closed', () => {
    render(<Modal {...defaultProps} isOpen={false} />);
    expect(screen.queryByText('Test Modal')).not.toBeInTheDocument();
  });

  it('calls onClose when close button is clicked', async () => {
    let closed = false;
    const handleClose = () => { closed = true; };
    const user = userEvent.setup();

    render(<Modal {...defaultProps} onClose={handleClose} />);
    const closeButton = screen.getByRole('button', { name: /close modal/i });
    await user.click(closeButton);

    expect(closed).toBe(true);
  });

  // BUG TEST: Modal should close on Escape key press.
  // This is a standard accessibility requirement for modal dialogs.
  it('closes on Escape key press', async () => {
    let closed = false;
    const handleClose = () => { closed = true; };
    const user = userEvent.setup();

    render(<Modal {...defaultProps} onClose={handleClose} />);
    await user.keyboard('{Escape}');

    expect(closed).toBe(true);
  });

  // BUG TEST: Modal should have role="dialog" for screen readers.
  it('has dialog role for accessibility', () => {
    render(<Modal {...defaultProps} />);
    // Should have role="dialog" or role="alertdialog"
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  // BUG TEST: Modal title should be linked via aria-labelledby.
  it('links title with aria-labelledby', () => {
    render(<Modal {...defaultProps} />);
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-labelledby');
  });
});
