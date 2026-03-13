import type { ReactNode } from 'react';

type CharacterDetailRowProps = {
  label: string;
  value?: string;
  children?: ReactNode;
};

export const CharacterDetailRow = ({
  label,
  value,
  children,
}: CharacterDetailRowProps) => {
  return (
    <div className="flex flex-col justify-between border-b border-gray-100 pb-3">
      <span className="text-sm text-gray-500">{label}</span>
      {children ?? (
        <span className="text-sm font-medium text-gray-900">{value}</span>
      )}
    </div>
  );
};
