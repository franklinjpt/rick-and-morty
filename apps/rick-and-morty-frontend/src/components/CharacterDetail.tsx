import type { Character } from '@rick-and-morty/shared';
import { Heart } from 'lucide-react';
import { StatusBadge } from './StatusBadge';

type CharacterDetailProps = {
  character: Character;
  onToggleFavorite: (character: Character) => void;
};

export const CharacterDetail = ({
  character,
  onToggleFavorite,
}: CharacterDetailProps) => {
  return (
    <div className="w-full flex flex-col p-10">
      <div className="relative h-20 w-20">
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
        <button
          type="button"
          onClick={() => onToggleFavorite(character)}
          aria-label={
            character.isFavorite
              ? `Remove ${character.name} from favorites`
              : `Add ${character.name} to favorites`
          }
          className="absolute bottom-0 right-0 rounded-full bg-white p-1.5 text-gray-400 shadow-md ring-1 ring-gray-200 transition-colors hover:text-green-500"
        >
          <Heart
            className={`h-4 w-4 ${
              character.isFavorite
                ? 'fill-green-500 text-green-500'
                : 'text-gray-300'
            }`}
          />
        </button>
      </div>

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
