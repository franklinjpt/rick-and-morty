import type { Character } from '@rick-and-morty/shared';
import { CharacterListItem } from '../../components/CharacterListItem';
import type { CharacterWithNotes, SortOrder } from './types';

type CharacterSectionProps = {
  title: string;
  characters: CharacterWithNotes[];
  sortOrder: SortOrder;
  onSortOrderChange: (sortOrder: SortOrder) => void;
  selectedCharacterId: number | null;
  onSelect: (character: CharacterWithNotes) => void;
  onToggleFavorite: (character: Character) => void;
};

export const CharacterSection = ({
  title,
  characters,
  sortOrder,
  onSortOrderChange,
  selectedCharacterId,
  onSelect,
  onToggleFavorite,
}: CharacterSectionProps) => {
  const canSort = characters.length > 1;

  return (
    <section aria-label={title} className="pb-4">
      <div className="flex items-center justify-between gap-2 px-2 pb-2">
        <h2 className="text-xs font-semibold tracking-wide text-gray-500">
          {`${title}(${characters.length})`}
        </h2>
        <div
          role="group"
          aria-label={`${title} sort order`}
          className="flex rounded-md bg-gray-100 p-0.5"
        >
          <button
            type="button"
            onClick={() => onSortOrderChange('asc')}
            disabled={!canSort}
            aria-label={`Sort ${title} A-Z`}
            aria-pressed={sortOrder === 'asc'}
            className={`rounded px-2 py-1 text-[10px] font-semibold transition-colors ${
              sortOrder === 'asc'
                ? 'bg-white text-[#8054C7] shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            } ${!canSort ? 'cursor-not-allowed opacity-50' : ''}`}
          >
            A-Z
          </button>
          <button
            type="button"
            onClick={() => onSortOrderChange('desc')}
            disabled={!canSort}
            aria-label={`Sort ${title} Z-A`}
            aria-pressed={sortOrder === 'desc'}
            className={`rounded px-2 py-1 text-[10px] font-semibold transition-colors ${
              sortOrder === 'desc'
                ? 'bg-white text-[#8054C7] shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            } ${!canSort ? 'cursor-not-allowed opacity-50' : ''}`}
          >
            Z-A
          </button>
        </div>
      </div>
      <div className="space-y-0.5">
        {characters.map((character) => (
          <CharacterListItem
            key={character.id}
            character={character}
            isSelected={selectedCharacterId === character.id}
            onSelect={onSelect}
            onToggleFavorite={onToggleFavorite}
          />
        ))}
      </div>
      {characters.length === 0 ? (
        <p className="px-2 text-xs text-gray-400">No characters found.</p>
      ) : null}
    </section>
  );
};
