import { ArrowLeft } from 'lucide-react';
import { useQuery } from '@apollo/client/react';
import { useLocation, useNavigate, useParams } from 'react-router';
import type { Character } from '@rick-and-morty/shared';
import { CharacterDetail } from '../components/CharacterDetail';
import { CharacterBrowserSidebar } from '../components/home-page/CharacterBrowserSidebar';
import { HOME_PAGE_QUERY } from '../graphql/homePageQuery';
import { CHARACTER_NOTES_QUERY } from '../graphql/characterNotesQuery';
import { useCharacterFilters } from '../hooks/home-page/useCharacterFilters';
import { useCharacterMutations } from '../hooks/home-page/useCharacterMutations';
import type {
  CharacterRouteState,
  CharacterNotesQueryData,
  CharacterNotesQueryVariables,
  HomePageQueryData,
  HomePageQueryVariables,
} from '../lib/home-page/types';

const isMobileViewport = () =>
  typeof window !== 'undefined' &&
  'matchMedia' in window &&
  window.matchMedia('(max-width: 767px)').matches;

const CharacterDetailPageState = ({
  title,
  message,
  showBackButton = true,
  routeState,
}: {
  title: string;
  message: string;
  showBackButton?: boolean;
  routeState?: CharacterRouteState | null;
}) => {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <main className="min-h-screen bg-white">
      {showBackButton ? (
        <div className="border-b border-gray-200 px-4 py-3">
          <button
            type="button"
            onClick={() =>
              navigate(
                {
                  pathname: '/',
                  search: location.search,
                },
                {
                  state: routeState ?? undefined,
                },
              )
            }
            aria-label="Back to character list"
            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:border-gray-300 hover:bg-gray-50"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to character list
          </button>
        </div>
      ) : null}
      <div className="flex min-h-[calc(100vh-73px)] items-center justify-center px-6">
        <div className="max-w-sm text-center">
          <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
          <p className="mt-2 text-sm text-gray-500">{message}</p>
        </div>
      </div>
    </main>
  );
};

export const CharacterDetailPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const routeState = location.state as CharacterRouteState | null;
  const { characterId } = useParams();
  const filters = useCharacterFilters({
    initialStarredSortOrder: routeState?.starredSortOrder,
    initialRegularSortOrder: routeState?.regularSortOrder,
  });
  const mobileViewport = isMobileViewport();
  const parsedCharacterId = Number(characterId);
  const hasValidCharacterId = Number.isInteger(parsedCharacterId);
  const { data, previousData, error, loading } = useQuery<
    HomePageQueryData,
    HomePageQueryVariables
  >(HOME_PAGE_QUERY, {
    skip: !hasValidCharacterId,
    variables: filters.queryVariables,
  });
  const queryData = data ?? previousData;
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
  const selectedCharacter =
    hasValidCharacterId && queryData
      ? (visibleCharacters.find(
          (character) => character.id === parsedCharacterId,
        ) ?? null)
      : null;
  const { data: notesData } = useQuery<
    CharacterNotesQueryData,
    CharacterNotesQueryVariables
  >(CHARACTER_NOTES_QUERY, {
    variables: { characterId: parsedCharacterId },
    skip: !selectedCharacter,
  });
  const { addNote, isAddingNote, toggleFavorite } = useCharacterMutations(
    filters.queryVariables,
  );

  if (!hasValidCharacterId) {
    return (
      <CharacterDetailPageState
        title="Character not found"
        message="We could not find that character. Return to the list and try another one."
        showBackButton={mobileViewport}
        routeState={routeState}
      />
    );
  }

  if (loading && !queryData) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-white">
        <p className="text-lg text-gray-500">
          Loading character transmission...
        </p>
      </main>
    );
  }

  if (error && !queryData) {
    return (
      <CharacterDetailPageState
        title="Character details are unavailable"
        message={error.message}
        showBackButton={mobileViewport}
        routeState={routeState}
      />
    );
  }

  if (!selectedCharacter) {
    return (
      <CharacterDetailPageState
        title="Character not found"
        message="We could not find that character. Return to the list and try another one."
        showBackButton={mobileViewport}
        routeState={routeState}
      />
    );
  }

  const notes = notesData?.characterNotes ?? [];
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

  if (mobileViewport) {
    return (
      <main className="min-h-screen bg-white">
        <div className="border-b border-gray-200 px-4 py-3">
          <button
            type="button"
            onClick={() =>
              navigate(
                {
                  pathname: '/',
                  search: location.search,
                },
                {
                  state: {
                    starredSortOrder: filters.starredSortOrder,
                    regularSortOrder: filters.regularSortOrder,
                  } satisfies CharacterRouteState,
                },
              )
            }
            aria-label="Back to character list"
            className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:border-gray-300 hover:bg-gray-50"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to character list
          </button>
        </div>
        <CharacterDetail
          character={selectedCharacter}
          notes={notes}
          onToggleFavorite={toggleFavorite}
          onAddNote={(content) => addNote(selectedCharacter.id, content)}
          isAddingNote={isAddingNote}
        />
      </main>
    );
  }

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
        selectedCharacterId={selectedCharacter.id}
        onCharacterSelect={handleCharacterSelect}
        onToggleFavorite={toggleFavorite}
      />
      <main className="flex flex-1 items-start overflow-y-auto bg-white pt-5">
        <CharacterDetail
          character={selectedCharacter}
          notes={notes}
          onToggleFavorite={toggleFavorite}
          onAddNote={(content) => addNote(selectedCharacter.id, content)}
          isAddingNote={isAddingNote}
        />
      </main>
    </div>
  );
};

export default CharacterDetailPage;
