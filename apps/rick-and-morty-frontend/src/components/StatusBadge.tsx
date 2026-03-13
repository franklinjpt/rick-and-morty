import type { CharacterStatus } from '@rick-and-morty/shared';

const statusConfig: Record<
  CharacterStatus,
  { bg: string; text: string; dot: string }
> = {
  Alive: { bg: 'bg-green-50', text: 'text-green-600', dot: 'bg-green-500' },
  Dead: { bg: 'bg-red-50', text: 'text-red-600', dot: 'bg-red-500' },
  unknown: { bg: 'bg-gray-100', text: 'text-gray-500', dot: 'bg-gray-400' },
};

type StatusBadgeProps = {
  status: CharacterStatus;
};

export const StatusBadge = ({ status }: StatusBadgeProps) => {
  const config = statusConfig[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-semibold ${config.bg} ${config.text} w-auto max-w-max`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${config.dot}`} />
      {status}
    </span>
  );
};
