import type { Character } from '@rick-and-morty/shared';
import { CharacterDetail } from '../components/CharacterDetail';
import { BackToListButton } from '../components/character-detail/BackToListButton';
import { CharacterDetailPageState } from '../components/character-detail/CharacterDetailPageState';
import { CharacterBrowserSidebar } from '../components/home-page/CharacterBrowserSidebar';
import { useCharacterDetailData } from '../hooks/character-detail/useCharacterDetailData';
import type { CharacterRouteState } from '../lib/home-page/types';

const isMobileViewport = () =>
  typeof window !== 'undefined' &&
  'matchMedia' in window &&
  window.matchMedia('(max-width: 767px)').matches;

export const CharacterDetailPage = () => {
  const {
    navigate,
    location,
    routeState,
    filters,
    hasValidCharacterId,
    loading,
    error,
    queryData,
    selectedCharacter,
    notes,
    visibleStarredCharacters,
    visibleRegularCharacters,
    visibleCharacters,
    addNote,
    isAddingNote,
    toggleFavorite,
  } = useCharacterDetailData();
  const mobileViewport = isMobileViewport();

  if (!hasValidCharacterId) {
    return (
      <CharacterDetailPageState
        title="Character not found"
        message="We could not find that character. Return to the list and try another one."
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
        routeState={routeState}
      />
    );
  }

  const filterState: CharacterRouteState = {
    starredSortOrder: filters.starredSortOrder,
    regularSortOrder: filters.regularSortOrder,
  };

  const handleCharacterSelect = (character: Character) => {
    navigate(
      {
        pathname: `/characters/${character.id}`,
        search: location.search,
      },
      { state: filterState },
    );
  };

  if (mobileViewport) {
    return (
      <main className="min-h-screen bg-white">
        <BackToListButton state={filterState} />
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
