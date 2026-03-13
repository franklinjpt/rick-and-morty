import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import type { Character } from '@rick-and-morty/shared';
import type { CharacterSpeciesFilter } from '../../components/CharacterFilterPanel';
import type {
  CharacterFilter,
  CharacterGenderFilter,
  CharacterSections,
  CharacterStatusFilter,
  HomePageQueryVariables,
  SortOrder,
} from '../../lib/home-page/types';

const SEARCH_DEBOUNCE_MS = 300;
const CHARACTER_FILTER_PARAM = 'character';

const parseCharacterFilter = (value: string | null): CharacterFilter => {
  if (value === 'starred' || value === 'others') {
    return value;
  }

  return 'all';
};

const parseSpeciesFilter = (value: string | null): CharacterSpeciesFilter => {
  if (value === 'Human' || value === 'Alien') {
    return value;
  }

  return 'all';
};

const parseStatusFilter = (value: string | null): CharacterStatusFilter => {
  if (value === 'Alive' || value === 'Dead' || value === 'unknown') {
    return value;
  }

  return 'all';
};

const parseGenderFilter = (value: string | null): CharacterGenderFilter => {
  if (
    value === 'Female' ||
    value === 'Male' ||
    value === 'Genderless' ||
    value === 'unknown'
  ) {
    return value;
  }

  return 'all';
};

const readUrlFilters = (searchParams: URLSearchParams) => ({
  searchInput: searchParams.get('name') ?? '',
  characterFilter: parseCharacterFilter(
    searchParams.get(CHARACTER_FILTER_PARAM),
  ),
  speciesFilter: parseSpeciesFilter(searchParams.get('species')),
  statusFilter: parseStatusFilter(searchParams.get('status')),
  genderFilter: parseGenderFilter(searchParams.get('gender')),
  originFilter: searchParams.get('origin') ?? '',
});

const setSearchParam = (
  searchParams: URLSearchParams,
  key: string,
  value: string,
) => {
  if (value.trim()) {
    searchParams.set(key, value);
    return;
  }

  searchParams.delete(key);
};

const sortCharactersByName = (
  characters: Character[],
  sortOrder: SortOrder,
): Character[] =>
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

type UseCharacterFiltersOptions = {
  initialStarredSortOrder?: SortOrder;
  initialRegularSortOrder?: SortOrder;
};

export const useCharacterFilters = ({
  initialStarredSortOrder = 'asc',
  initialRegularSortOrder = 'asc',
}: UseCharacterFiltersOptions = {}) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialUrlFilters = useMemo(
    () => readUrlFilters(searchParams),
    [searchParams],
  );
  const [searchInput, setSearchInputState] = useState(
    initialUrlFilters.searchInput,
  );
  const [searchFilter, setSearchFilter] = useState(
    initialUrlFilters.searchInput.trim(),
  );
  const [showFilters, setShowFilters] = useState(false);
  const [characterFilter, setCharacterFilter] = useState<CharacterFilter>(
    initialUrlFilters.characterFilter,
  );
  const [speciesFilter, setSpeciesFilter] = useState<CharacterSpeciesFilter>(
    initialUrlFilters.speciesFilter,
  );
  const [draftSpeciesFilter, setDraftSpeciesFilter] =
    useState<CharacterSpeciesFilter>(initialUrlFilters.speciesFilter);
  const [statusFilter, setStatusFilter] = useState<CharacterStatusFilter>(
    initialUrlFilters.statusFilter,
  );
  const [draftStatusFilter, setDraftStatusFilter] =
    useState<CharacterStatusFilter>(initialUrlFilters.statusFilter);
  const [genderFilter, setGenderFilter] = useState<CharacterGenderFilter>(
    initialUrlFilters.genderFilter,
  );
  const [draftGenderFilter, setDraftGenderFilter] =
    useState<CharacterGenderFilter>(initialUrlFilters.genderFilter);
  const [originFilter, setOriginFilter] = useState(
    initialUrlFilters.originFilter,
  );
  const [draftOriginFilter, setDraftOriginFilter] = useState(
    initialUrlFilters.originFilter,
  );
  const [starredSortOrder, setStarredSortOrder] = useState<SortOrder>(
    initialStarredSortOrder,
  );
  const [regularSortOrder, setRegularSortOrder] = useState<SortOrder>(
    initialRegularSortOrder,
  );
  const skipSearchParamSyncRef = useRef(false);

  // Browser navigation can replace the URL outside our handlers, so we rehydrate from router state here.
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    if (skipSearchParamSyncRef.current) {
      skipSearchParamSyncRef.current = false;
      return;
    }

    const nextUrlFilters = readUrlFilters(searchParams);

    if (nextUrlFilters.searchInput !== searchInput) {
      setSearchInputState(nextUrlFilters.searchInput);
      setSearchFilter(nextUrlFilters.searchInput.trim());
    }

    if (nextUrlFilters.characterFilter !== characterFilter) {
      setCharacterFilter(nextUrlFilters.characterFilter);
    }

    if (nextUrlFilters.speciesFilter !== speciesFilter) {
      setSpeciesFilter(nextUrlFilters.speciesFilter);
      setDraftSpeciesFilter(nextUrlFilters.speciesFilter);
    }

    if (nextUrlFilters.statusFilter !== statusFilter) {
      setStatusFilter(nextUrlFilters.statusFilter);
      setDraftStatusFilter(nextUrlFilters.statusFilter);
    }

    if (nextUrlFilters.genderFilter !== genderFilter) {
      setGenderFilter(nextUrlFilters.genderFilter);
      setDraftGenderFilter(nextUrlFilters.genderFilter);
    }

    if (nextUrlFilters.originFilter !== originFilter) {
      setOriginFilter(nextUrlFilters.originFilter);
      setDraftOriginFilter(nextUrlFilters.originFilter);
    }
  }, [
    characterFilter,
    genderFilter,
    originFilter,
    searchInput,
    searchParams,
    speciesFilter,
    statusFilter,
  ]);
  /* eslint-enable react-hooks/set-state-in-effect */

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

  const updateUrlFilters = ({
    nextSearchInput = searchInput,
    nextCharacterFilter = characterFilter,
    nextStatusFilter = statusFilter,
    nextSpeciesFilter = speciesFilter,
    nextGenderFilter = genderFilter,
    nextOriginFilter = originFilter,
  }: {
    nextSearchInput?: string;
    nextCharacterFilter?: CharacterFilter;
    nextStatusFilter?: CharacterStatusFilter;
    nextSpeciesFilter?: CharacterSpeciesFilter;
    nextGenderFilter?: CharacterGenderFilter;
    nextOriginFilter?: string;
  }) => {
    const nextSearchParams = new URLSearchParams(searchParams);

    setSearchParam(nextSearchParams, 'name', nextSearchInput);

    if (nextCharacterFilter === 'all') {
      nextSearchParams.delete(CHARACTER_FILTER_PARAM);
    } else {
      nextSearchParams.set(CHARACTER_FILTER_PARAM, nextCharacterFilter);
    }

    if (nextStatusFilter === 'all') {
      nextSearchParams.delete('status');
    } else {
      nextSearchParams.set('status', nextStatusFilter);
    }

    if (nextSpeciesFilter === 'all') {
      nextSearchParams.delete('species');
    } else {
      nextSearchParams.set('species', nextSpeciesFilter);
    }

    if (nextGenderFilter === 'all') {
      nextSearchParams.delete('gender');
    } else {
      nextSearchParams.set('gender', nextGenderFilter);
    }

    setSearchParam(nextSearchParams, 'origin', nextOriginFilter);
    skipSearchParamSyncRef.current = true;
    setSearchParams(nextSearchParams, { replace: true });
  };

  const setSearchInput = (nextSearchInput: string) => {
    setSearchInputState(nextSearchInput);
    updateUrlFilters({ nextSearchInput });
  };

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
    updateUrlFilters({
      nextStatusFilter: draftStatusFilter,
      nextSpeciesFilter: draftSpeciesFilter,
      nextGenderFilter: draftGenderFilter,
      nextOriginFilter: draftOriginFilter,
    });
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
    updateUrlFilters({
      nextCharacterFilter: 'all',
      nextStatusFilter: 'all',
      nextSpeciesFilter: 'all',
      nextGenderFilter: 'all',
      nextOriginFilter: '',
    });
  };

  const handleCharacterFilterChange = (
    nextCharacterFilter: CharacterFilter,
  ) => {
    setCharacterFilter(nextCharacterFilter);
    updateUrlFilters({ nextCharacterFilter });
  };

  const buildCharacterSections = (
    characters: Character[],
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
      onCharacterFilterChange: handleCharacterFilterChange,
      onSpeciesFilterChange: setDraftSpeciesFilter,
      onStatusFilterChange: setDraftStatusFilter,
      onGenderFilterChange: setDraftGenderFilter,
      onOriginFilterChange: setDraftOriginFilter,
      onApply: handleApplyFilters,
      onClear: handleClearFilters,
    },
  };
};
