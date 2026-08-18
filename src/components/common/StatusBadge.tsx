interface StatusBadgeProps {
  status: string;
  color?: 'green' | 'red' | 'yellow' | 'blue' | 'gray';
}

const colorMap: Record<string, string> = {
  green: 'bg-green-100 text-green-800',
  red: 'bg-red-100 text-red-800',
  yellow: 'bg-yellow-100 text-yellow-800',
  blue: 'bg-blue-100 text-blue-800',
  gray: 'bg-gray-100 text-gray-800',
};

export function StatusBadge({ status, color = 'gray' }: StatusBadgeProps) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colorMap[color]}`}>
      {status}
    </span>
  );
}
