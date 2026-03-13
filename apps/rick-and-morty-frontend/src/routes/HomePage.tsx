import { useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { useQuery } from '@apollo/client/react';
import { useNavigate } from 'react-router';
import { HOME_PAGE_QUERY } from '../graphql/homePageQuery';
import { SearchBar } from '../components/SearchBar';
import { CharacterDetail } from '../components/CharacterDetail';
import { CharacterFilterPanel } from '../components/CharacterFilterPanel';
import { CharacterSection } from './home-page/CharacterSection';
import { useCharacterFilters } from './home-page/useCharacterFilters';
import { useCharacterMutations } from './home-page/useCharacterMutations';
import type {
  CharacterWithNotes,
  HomePageQueryData,
  HomePageQueryVariables,
} from './home-page/types';

const isMobileViewport = () =>
  typeof window !== 'undefined' &&
  'matchMedia' in window &&
  window.matchMedia('(max-width: 767px)').matches;

export const HomePage = () => {
  const navigate = useNavigate();
  const filters = useCharacterFilters();
  const [selectedCharacter, setSelectedCharacter] =
    useState<CharacterWithNotes | null>(null);
  const { data, previousData, error, loading } = useQuery<
    HomePageQueryData,
    HomePageQueryVariables
  >(HOME_PAGE_QUERY, {
    variables: filters.queryVariables,
  });
  const queryData = data ?? previousData;
  const { addNote, isAddingNote, toggleFavorite } = useCharacterMutations(
    filters.queryVariables,
  );

  if (loading && !queryData) {
    return (
      <div className="flex h-screen items-center justify-center">
        <p className="text-lg text-gray-500">
          Connecting to the GraphQL universe...
        </p>
      </div>
    );
  }

  if (error && !queryData) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900">Rick and Morty</h1>
          <p className="mt-2 text-gray-500">
            The frontend is running, but the backend is not answering yet.
          </p>
          <code className="mt-4 block text-sm text-red-500">
            {error?.message ?? 'No GraphQL data was returned.'}
          </code>
        </div>
      </div>
    );
  }

  if (!queryData) {
    return null;
  }

  const {
    visibleStarredCharacters,
    visibleRegularCharacters,
    visibleCharacters,
  } = filters.buildCharacterSections(queryData.characters);
  const selectedCharacterFromQuery = selectedCharacter
    ? (queryData.characters.find(
        (character) => character.id === selectedCharacter.id,
      ) ?? null)
    : null;
  const selected =
    selectedCharacterFromQuery &&
    visibleCharacters.some(
      (character) => character.id === selectedCharacterFromQuery.id,
    )
      ? selectedCharacterFromQuery
      : (visibleCharacters[0] ?? null);

  const handleCharacterSelect = (character: CharacterWithNotes) => {
    // Mobile uses a dedicated detail route so the content is reachable on small screens.
    if (isMobileViewport()) {
      navigate(`/characters/${character.id}`);
      return;
    }

    setSelectedCharacter(character);
  };

  return (
    <div className="min-h-screen md:flex md:h-screen">
      {/* Left sidebar */}
      <aside className="flex min-h-screen w-full flex-col bg-[#FAFAFA] md:w-96 md:shrink-0 md:border-r md:border-gray-200">
        <div className="border-b border-gray-200 p-4">
          <h1 className="text-lg font-bold text-gray-900">
            Rick and Morty list
          </h1>
        </div>

        <div className="space-y-3 p-4">
          <div className="flex items-center gap-2">
            <div className="flex-1">
              <SearchBar
                value={filters.searchInput}
                onChange={filters.setSearchInput}
              />
            </div>
            <button
              type="button"
              onClick={filters.handleFilterPanelToggle}
              aria-label="Toggle filters"
              className={`flex items-center gap-2 rounded-lg border px-3 py-2 transition-colors ${
                filters.showFilters
                  ? 'border-[#D8C4F7] bg-[#EEE3FF] text-[#5A3696]'
                  : 'border-[#E5E7EB] bg-white text-[#6B7280] hover:border-[#D8C4F7] hover:text-[#5A3696]'
              }`}
            >
              <SlidersHorizontal className="h-4 w-4" />
              <span className="text-sm font-medium leading-5">Filter</span>
              {filters.activeFilterCount > 0 ? (
                <span className="rounded-full bg-[#63D83833] px-3 py-0.5 text-sm font-normal leading-5 text-[#3B8520]">
                  {filters.activeFilterLabel}
                </span>
              ) : null}
            </button>
          </div>

          {filters.showFilters ? (
            <CharacterFilterPanel {...filters.filterPanelProps} />
          ) : null}
        </div>

        <div className="flex-1 overflow-y-auto px-2 pb-4">
          {filters.activeFilterCount > 0 && (
            <p className="px-2 pb-2 text-base font-normal text-[#2563EB]">
              {visibleCharacters.length} Results
            </p>
          )}

          <CharacterSection
            title="STARRED CHARACTERS"
            characters={visibleStarredCharacters}
            sortOrder={filters.starredSortOrder}
            onSortOrderChange={filters.setStarredSortOrder}
            selectedCharacterId={selected?.id ?? null}
            onSelect={handleCharacterSelect}
            onToggleFavorite={toggleFavorite}
          />
          <CharacterSection
            title="CHARACTERS"
            characters={visibleRegularCharacters}
            sortOrder={filters.regularSortOrder}
            onSortOrderChange={filters.setRegularSortOrder}
            selectedCharacterId={selected?.id ?? null}
            onSelect={handleCharacterSelect}
            onToggleFavorite={toggleFavorite}
          />
        </div>
      </aside>

      {/* Right detail panel */}
      <main className="hidden flex-1 items-start overflow-y-auto bg-white pt-5 md:flex">
        {selected ? (
          <CharacterDetail
            character={selected}
            notes={selected.notes}
            onToggleFavorite={toggleFavorite}
            onAddNote={(content) => addNote(selected, content)}
            isAddingNote={isAddingNote}
          />
        ) : (
          <p className="text-gray-400">Select a character to view details</p>
        )}
      </main>
    </div>
  );
};

export default HomePage;
