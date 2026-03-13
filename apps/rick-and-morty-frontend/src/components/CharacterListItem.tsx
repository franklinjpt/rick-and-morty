import { Heart } from 'lucide-react';
import type { Character } from '@rick-and-morty/shared';

const statusDotColor: Record<string, string> = {
  Alive: 'bg-green-500',
  Dead: 'bg-red-500',
  unknown: 'bg-gray-400',
};

type CharacterListItemProps<TCharacter extends Character> = {
  character: TCharacter;
  isSelected: boolean;
  onSelect: (character: TCharacter) => void;
  onToggleFavorite: (character: TCharacter) => void;
};

export const CharacterListItem = <TCharacter extends Character>({
  character,
  isSelected,
  onSelect,
  onToggleFavorite,
}: CharacterListItemProps<TCharacter>) => {
  const selectionClasses = isSelected
    ? 'hover:bg-gray-50 md:bg-indigo-50 md:ring-1 md:ring-indigo-200 md:hover:bg-indigo-50'
    : 'hover:bg-gray-50';

  return (
    <div
      className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${selectionClasses}`}
    >
      <button
        type="button"
        onClick={() => onSelect(character)}
        className="flex min-w-0 flex-1 items-center gap-3 text-left"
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
      </button>

      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          onToggleFavorite(character);
        }}
        aria-label={
          character.isFavorite
            ? `Remove ${character.name} from favorites`
            : `Add ${character.name} to favorites`
        }
        className="rounded-full p-1.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-red-500"
      >
        <Heart
          className={`h-4 w-4 shrink-0 cursor-pointer ${
            character.isFavorite
              ? 'fill-green-500 text-green-500'
              : 'text-gray-300'
          }`}
        />
      </button>
    </div>
  );
};
