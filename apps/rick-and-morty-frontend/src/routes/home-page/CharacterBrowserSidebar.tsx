import { SlidersHorizontal } from 'lucide-react';
import type { Character } from '@rick-and-morty/shared';
import type { ComponentProps } from 'react';
import { SearchBar } from '../../components/SearchBar';
import { CharacterFilterPanel } from '../../components/CharacterFilterPanel';
import { CharacterSection } from './CharacterSection';
import type { SortOrder } from './types';

type CharacterBrowserSidebarProps = {
  searchInput: string;
  onSearchInputChange: (value: string) => void;
  showFilters: boolean;
  onFilterPanelToggle: () => void;
  activeFilterCount: number;
  activeFilterLabel: string;
  filterPanelProps: ComponentProps<typeof CharacterFilterPanel>;
  visibleCharactersCount: number;
  visibleStarredCharacters: Character[];
  visibleRegularCharacters: Character[];
  starredSortOrder: SortOrder;
  onStarredSortOrderChange: (sortOrder: SortOrder) => void;
  regularSortOrder: SortOrder;
  onRegularSortOrderChange: (sortOrder: SortOrder) => void;
  selectedCharacterId: number | null;
  onCharacterSelect: (character: Character) => void;
  onToggleFavorite: (character: Character) => void;
};

export const CharacterBrowserSidebar = ({
  searchInput,
  onSearchInputChange,
  showFilters,
  onFilterPanelToggle,
  activeFilterCount,
  activeFilterLabel,
  filterPanelProps,
  visibleCharactersCount,
  visibleStarredCharacters,
  visibleRegularCharacters,
  starredSortOrder,
  onStarredSortOrderChange,
  regularSortOrder,
  onRegularSortOrderChange,
  selectedCharacterId,
  onCharacterSelect,
  onToggleFavorite,
}: CharacterBrowserSidebarProps) => {
  return (
    <aside className="flex min-h-screen w-full flex-col bg-[#FAFAFA] md:w-96 md:shrink-0 md:border-r md:border-gray-200">
      <div className="border-b border-gray-200 p-4">
        <h1 className="text-lg font-bold text-gray-900">Rick and Morty list</h1>
      </div>

      <div className="space-y-3 p-4">
        <div className="flex items-center gap-2">
          <div className="flex-1">
            <SearchBar value={searchInput} onChange={onSearchInputChange} />
          </div>
          <button
            type="button"
            onClick={onFilterPanelToggle}
            aria-label="Toggle filters"
            className={`flex items-center gap-2 rounded-lg border px-3 py-2 transition-colors ${
              showFilters
                ? 'border-[#D8C4F7] bg-[#EEE3FF] text-[#5A3696]'
                : 'border-[#E5E7EB] bg-white text-[#6B7280] hover:border-[#D8C4F7] hover:text-[#5A3696]'
            }`}
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span className="text-sm font-medium leading-5">Filter</span>
            {activeFilterCount > 0 ? (
              <span className="rounded-full bg-[#63D83833] px-3 py-0.5 text-sm font-normal leading-5 text-[#3B8520]">
                {activeFilterLabel}
              </span>
            ) : null}
          </button>
        </div>

        {showFilters ? <CharacterFilterPanel {...filterPanelProps} /> : null}
      </div>

      <div className="flex-1 overflow-y-auto px-2 pb-4">
        {activeFilterCount > 0 ? (
          <p className="px-2 pb-2 text-base font-normal text-[#2563EB]">
            {visibleCharactersCount} Results
          </p>
        ) : null}

        <CharacterSection
          title="STARRED CHARACTERS"
          characters={visibleStarredCharacters}
          sortOrder={starredSortOrder}
          onSortOrderChange={onStarredSortOrderChange}
          selectedCharacterId={selectedCharacterId}
          onSelect={onCharacterSelect}
          onToggleFavorite={onToggleFavorite}
        />
        <CharacterSection
          title="CHARACTERS"
          characters={visibleRegularCharacters}
          sortOrder={regularSortOrder}
          onSortOrderChange={onRegularSortOrderChange}
          selectedCharacterId={selectedCharacterId}
          onSelect={onCharacterSelect}
          onToggleFavorite={onToggleFavorite}
        />
      </div>
    </aside>
  );
};
