import type { Character } from '@rick-and-morty/shared';
import { StatusBadge } from './StatusBadge';

type CharacterDetailProps = {
  character: Character;
};

export const CharacterDetail = ({ character }: CharacterDetailProps) => {
  return (
    <div className="w-full flex flex-col p-10">
      {character.image ? (
        <img
          src={character.image}
          alt={character.name}
          className="h-20 w-20 rounded-full object-cover shadow-md"
        />
      ) : (
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gray-200 text-2xl font-bold text-gray-500">
          {character.name.charAt(0)}
        </div>
      )}

      <h2 className="text-2xl mt-2 mb-5 font-bold text-gray-900">
        {character.name}
      </h2>

      <div className="w-full space-y-4">
        <DetailRow label="Species" value={character.species} />
        <DetailRow label="Status">
          <StatusBadge status={character.status} />
        </DetailRow>
        <DetailRow label="Gender" value={character.gender} />
        <DetailRow label="Origin" value={character.origin} />
      </div>
    </div>
  );
};

type DetailRowProps = {
  label: string;
  value?: string;
  children?: React.ReactNode;
};

const DetailRow = ({ label, value, children }: DetailRowProps) => {
  return (
    <div className="flex flex-col justify-between border-b border-gray-100 pb-3">
      <span className="text-sm text-gray-500">{label}</span>
      {children ?? (
        <span className="text-sm font-medium text-gray-900">{value}</span>
      )}
    </div>
  );
};
