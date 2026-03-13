import type { Character } from '@rick-and-morty/shared';
import { Heart } from 'lucide-react';

type CharacterDetailHeaderProps = {
  character: Character;
  onToggleFavorite: (character: Character) => void;
};

export const CharacterDetailHeader = ({
  character,
  onToggleFavorite,
}: CharacterDetailHeaderProps) => {
  return (
    <header>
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

      <h2 className="mt-2 mb-5 text-2xl font-bold text-gray-900">
        {character.name}
      </h2>
    </header>
  );
};
