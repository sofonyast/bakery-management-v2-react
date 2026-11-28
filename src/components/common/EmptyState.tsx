import type { ReactNode } from 'react';
import { Icon } from './Icon';

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center py-12 text-center">
      <span className="text-ink-3">{icon ?? <Icon name="inbox" size={24} />}</span>
      <h3 className="mt-3 text-sm font-medium text-ink">{title}</h3>
      {description && <p className="mt-1 text-sm text-ink-2">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
