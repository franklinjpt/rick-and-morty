import { Heart } from 'lucide-react';
import type { Character } from '@rick-and-morty/shared';

const statusDotColor: Record<string, string> = {
  Alive: 'bg-green-500',
  Dead: 'bg-red-500',
  unknown: 'bg-gray-400',
};

type CharacterListItemProps = {
  character: Character;
  isSelected: boolean;
  onSelect: (character: Character) => void;
};

export const CharacterListItem = ({
  character,
  isSelected,
  onSelect,
}: CharacterListItemProps) => {
  return (
    <button
      type="button"
      onClick={() => onSelect(character)}
      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
        isSelected ? 'bg-indigo-50 ring-1 ring-indigo-200' : 'hover:bg-gray-50'
      }`}
    >
      <div className="relative shrink-0">
        {character.image ? (
          <img
            src={character.image}
            alt={character.name}
            className="h-10 w-10 rounded-full object-cover"
          />
        ) : (
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-200 text-sm font-medium text-gray-500">
            {character.name.charAt(0)}
          </div>
        )}
        <span
          className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white ${statusDotColor[character.status] ?? 'bg-gray-400'}`}
        />
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-gray-900">
          {character.name}
        </p>
        <p className="text-xs text-gray-500">{character.species}</p>
      </div>

      <Heart className="h-4 w-4 shrink-0 text-gray-300" />
    </button>
  );
};
