import { useQuery } from '@apollo/client/react';
import { useLocation, useNavigate } from 'react-router';
import type { Character } from '@rick-and-morty/shared';
import { HOME_PAGE_QUERY } from '../graphql/homePageQuery';
import { CHARACTER_NOTES_QUERY } from '../graphql/characterNotesQuery';
import { CharacterDetail } from '../components/CharacterDetail';
import { CharacterBrowserSidebar } from '../components/home-page/CharacterBrowserSidebar';
import { useCharacterFilters } from '../hooks/home-page/useCharacterFilters';
import { useCharacterMutations } from '../hooks/home-page/useCharacterMutations';
import type {
  CharacterRouteState,
  CharacterNotesQueryData,
  CharacterNotesQueryVariables,
  HomePageQueryData,
  HomePageQueryVariables,
} from '../lib/home-page/types';

export const HomePage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const routeState = location.state as CharacterRouteState | null;
  const filters = useCharacterFilters({
    initialStarredSortOrder: routeState?.starredSortOrder,
    initialRegularSortOrder: routeState?.regularSortOrder,
  });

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
  const {
    visibleStarredCharacters,
    visibleRegularCharacters,
    visibleCharacters,
  } = queryData
    ? filters.buildCharacterSections(queryData.characters)
    : {
        visibleStarredCharacters: [],
        visibleRegularCharacters: [],
        visibleCharacters: [],
      };
  const selectedCharacter = visibleCharacters[0] ?? null;

  const { data: notesData } = useQuery<
    CharacterNotesQueryData,
    CharacterNotesQueryVariables
  >(CHARACTER_NOTES_QUERY, {
    variables: { characterId: selectedCharacter?.id ?? 0 },
    skip: !selectedCharacter,
  });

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

  const handleCharacterSelect = (character: Character) => {
    navigate(
      {
        pathname: `/characters/${character.id}`,
        search: location.search,
      },
      {
        state: {
          starredSortOrder: filters.starredSortOrder,
          regularSortOrder: filters.regularSortOrder,
        } satisfies CharacterRouteState,
      },
    );
  };

  const notes = notesData?.characterNotes ?? [];

  return (
    <div className="min-h-screen md:flex md:h-screen">
      <CharacterBrowserSidebar
        searchInput={filters.searchInput}
        onSearchInputChange={filters.setSearchInput}
        showFilters={filters.showFilters}
        onFilterPanelToggle={filters.handleFilterPanelToggle}
        activeFilterCount={filters.activeFilterCount}
        activeFilterLabel={filters.activeFilterLabel}
        filterPanelProps={filters.filterPanelProps}
        visibleCharactersCount={visibleCharacters.length}
        visibleStarredCharacters={visibleStarredCharacters}
        visibleRegularCharacters={visibleRegularCharacters}
        starredSortOrder={filters.starredSortOrder}
        onStarredSortOrderChange={filters.setStarredSortOrder}
        regularSortOrder={filters.regularSortOrder}
        onRegularSortOrderChange={filters.setRegularSortOrder}
        selectedCharacterId={selectedCharacter?.id ?? null}
        onCharacterSelect={handleCharacterSelect}
        onToggleFavorite={toggleFavorite}
      />
      <main className="hidden flex-1 items-start overflow-y-auto bg-white pt-5 md:flex">
        {selectedCharacter ? (
          <CharacterDetail
            character={selectedCharacter}
            notes={notes}
            onToggleFavorite={toggleFavorite}
            onAddNote={(content) => addNote(selectedCharacter.id, content)}
            isAddingNote={isAddingNote}
          />
        ) : (
          <p className="text-gray-400 ml-4">
            Select a character to view details
          </p>
        )}
      </main>
    </div>
  );
};

export default HomePage;
