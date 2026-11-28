interface StatusBadgeProps {
  status: string;
  color?: 'green' | 'red' | 'yellow' | 'blue' | 'gray';
}

// A quiet label with a status dot. The dot carries the meaning.
const dotColor: Record<string, string> = {
  green: 'bg-good',
  red: 'bg-bad',
  yellow: 'bg-warn',
  blue: 'bg-crust',
  gray: 'bg-ink-3',
};

export function StatusBadge({ status, color = 'gray' }: StatusBadgeProps) {
  return (
    <span data-tone={color} className="inline-flex items-center gap-1.5 text-xs text-ink-2">
      <span className={`size-1.5 rounded-full ${dotColor[color]}`} aria-hidden="true" />
      {status}
    </span>
  );
}
