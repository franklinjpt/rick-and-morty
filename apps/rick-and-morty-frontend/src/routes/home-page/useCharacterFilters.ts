import { useEffect, useMemo, useState } from 'react';
import type { CharacterSpeciesFilter } from '../../components/CharacterFilterPanel';
import type {
  CharacterFilter,
  CharacterGenderFilter,
  CharacterSections,
  CharacterStatusFilter,
  CharacterWithNotes,
  HomePageQueryVariables,
  SortOrder,
} from './types';

const SEARCH_DEBOUNCE_MS = 300;

const sortCharactersByName = (
  characters: CharacterWithNotes[],
  sortOrder: SortOrder,
): CharacterWithNotes[] =>
  characters
    .map((character, index) => ({ character, index }))
    .sort((left, right) => {
      const direction = sortOrder === 'asc' ? 1 : -1;
      const comparison = left.character.name.localeCompare(
        right.character.name,
        undefined,
        {
          sensitivity: 'base',
        },
      );

      if (comparison !== 0) {
        return comparison * direction;
      }

      return left.index - right.index;
    })
    .map(({ character }) => character);

export const useCharacterFilters = () => {
  const [searchInput, setSearchInput] = useState('');
  const [searchFilter, setSearchFilter] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [characterFilter, setCharacterFilter] =
    useState<CharacterFilter>('all');
  const [speciesFilter, setSpeciesFilter] =
    useState<CharacterSpeciesFilter>('all');
  const [draftSpeciesFilter, setDraftSpeciesFilter] =
    useState<CharacterSpeciesFilter>('all');
  const [statusFilter, setStatusFilter] =
    useState<CharacterStatusFilter>('all');
  const [draftStatusFilter, setDraftStatusFilter] =
    useState<CharacterStatusFilter>('all');
  const [genderFilter, setGenderFilter] =
    useState<CharacterGenderFilter>('all');
  const [draftGenderFilter, setDraftGenderFilter] =
    useState<CharacterGenderFilter>('all');
  const [originFilter, setOriginFilter] = useState('');
  const [draftOriginFilter, setDraftOriginFilter] = useState('');
  const [starredSortOrder, setStarredSortOrder] = useState<SortOrder>('asc');
  const [regularSortOrder, setRegularSortOrder] = useState<SortOrder>('asc');

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setSearchFilter(searchInput.trim());
    }, SEARCH_DEBOUNCE_MS);

    return () => window.clearTimeout(timeoutId);
  }, [searchInput]);

  const queryVariables = useMemo<HomePageQueryVariables>(
    () => ({
      name: searchFilter || null,
      status: statusFilter === 'all' ? null : statusFilter,
      species: speciesFilter === 'all' ? null : speciesFilter,
      gender: genderFilter === 'all' ? null : genderFilter,
      origin: originFilter.trim() || null,
    }),
    [genderFilter, originFilter, searchFilter, speciesFilter, statusFilter],
  );

  const activeFilterCount = useMemo(
    () =>
      (searchFilter ? 1 : 0) +
      (characterFilter !== 'all' ? 1 : 0) +
      (statusFilter !== 'all' ? 1 : 0) +
      (speciesFilter !== 'all' ? 1 : 0) +
      (genderFilter !== 'all' ? 1 : 0) +
      (originFilter.trim() ? 1 : 0),
    [
      characterFilter,
      genderFilter,
      originFilter,
      searchFilter,
      speciesFilter,
      statusFilter,
    ],
  );

  const activeFilterLabel = `${activeFilterCount} ${
    activeFilterCount === 1 ? 'Filter' : 'Filters'
  }`;

  const handleFilterPanelToggle = () => {
    if (!showFilters) {
      setDraftStatusFilter(statusFilter);
      setDraftSpeciesFilter(speciesFilter);
      setDraftGenderFilter(genderFilter);
      setDraftOriginFilter(originFilter);
    }

    setShowFilters((currentValue) => !currentValue);
  };

  const handleApplyFilters = () => {
    setStatusFilter(draftStatusFilter);
    setSpeciesFilter(draftSpeciesFilter);
    setGenderFilter(draftGenderFilter);
    setOriginFilter(draftOriginFilter);
    setShowFilters(false);
  };

  const handleClearFilters = () => {
    setCharacterFilter('all');
    setStatusFilter('all');
    setSpeciesFilter('all');
    setGenderFilter('all');
    setOriginFilter('');
    setDraftStatusFilter('all');
    setDraftSpeciesFilter('all');
    setDraftGenderFilter('all');
    setDraftOriginFilter('');
    setShowFilters(false);
  };

  const buildCharacterSections = (
    characters: CharacterWithNotes[],
  ): CharacterSections => {
    const starredCharacters = sortCharactersByName(
      characters.filter((character) => character.isFavorite),
      starredSortOrder,
    );
    const regularCharacters = sortCharactersByName(
      characters.filter((character) => !character.isFavorite),
      regularSortOrder,
    );
    const visibleStarredCharacters =
      characterFilter === 'others' ? [] : starredCharacters;
    const visibleRegularCharacters =
      characterFilter === 'starred' ? [] : regularCharacters;

    return {
      visibleStarredCharacters,
      visibleRegularCharacters,
      visibleCharacters: [
        ...visibleStarredCharacters,
        ...visibleRegularCharacters,
      ],
    };
  };

  return {
    searchInput,
    setSearchInput,
    showFilters,
    handleFilterPanelToggle,
    activeFilterCount,
    activeFilterLabel,
    queryVariables,
    starredSortOrder,
    setStarredSortOrder,
    regularSortOrder,
    setRegularSortOrder,
    buildCharacterSections,
    filterPanelProps: {
      characterFilter,
      speciesFilter: draftSpeciesFilter,
      statusFilter: draftStatusFilter,
      genderFilter: draftGenderFilter,
      originFilter: draftOriginFilter,
      onCharacterFilterChange: setCharacterFilter,
      onSpeciesFilterChange: setDraftSpeciesFilter,
      onStatusFilterChange: setDraftStatusFilter,
      onGenderFilterChange: setDraftGenderFilter,
      onOriginFilterChange: setDraftOriginFilter,
      onApply: handleApplyFilters,
      onClear: handleClearFilters,
    },
  };
};
