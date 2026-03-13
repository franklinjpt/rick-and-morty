import { useEffect, useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { useMutation, useQuery } from '@apollo/client/react';
import type {
  Character,
  CharacterGender,
  CharacterStatus,
  HealthStatus,
  Note,
} from '@rick-and-morty/shared';
import { ADD_CHARACTER_NOTE_MUTATION } from '../graphql/addCharacterNoteMutation';
import { HOME_PAGE_QUERY } from '../graphql/homePageQuery';
import { TOGGLE_CHARACTER_FAVORITE_MUTATION } from '../graphql/toggleCharacterFavoriteMutation';
import { SearchBar } from '../components/SearchBar';
import { CharacterListItem } from '../components/CharacterListItem';
import { CharacterDetail } from '../components/CharacterDetail';
import {
  CharacterFilterPanel,
  type CharacterSpeciesFilter,
} from '../components/CharacterFilterPanel';

type CharacterWithNotes = Character & {
  notes: Note[];
};

type HomePageQueryData = {
  health: HealthStatus;
  characters: CharacterWithNotes[];
};

type HomePageQueryVariables = {
  name: string | null;
  status: CharacterStatus | null;
  species: string | null;
  gender: CharacterGender | null;
  origin: string | null;
};

type ToggleCharacterFavoriteData = {
  toggleCharacterFavorite: Character;
};

type ToggleCharacterFavoriteVariables = {
  characterId: number;
  isFavorite: boolean;
};

type AddCharacterNoteData = {
  addCharacterNote: Note;
};

type AddCharacterNoteVariables = {
  characterId: number;
  content: string;
};

type SortOrder = 'asc' | 'desc';
type CharacterFilter = 'all' | 'starred' | 'others';
type CharacterStatusFilter = 'all' | CharacterStatus;
type CharacterGenderFilter = 'all' | CharacterGender;
const SEARCH_DEBOUNCE_MS = 300;

const updateCharacterList = (
  currentData: HomePageQueryData,
  updatedCharacter: Character,
): HomePageQueryData => ({
  ...currentData,
  characters: currentData.characters.map((character) =>
    character.id === updatedCharacter.id
      ? {
          ...character,
          ...updatedCharacter,
        }
      : character,
  ),
});

const updateCharacterNotes = (
  currentData: HomePageQueryData,
  newNote: Note,
): HomePageQueryData => ({
  ...currentData,
  characters: currentData.characters.map((character) =>
    character.id === newNote.characterId
      ? {
          ...character,
          notes: [
            newNote,
            ...character.notes.filter(
              (note) =>
                note.id !== newNote.id &&
                !(
                  newNote.id > 0 &&
                  note.id < 0 &&
                  note.content === newNote.content
                ),
            ),
          ],
        }
      : character,
  ),
});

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

export const HomePage = () => {
  const [selectedCharacter, setSelectedCharacter] =
    useState<CharacterWithNotes | null>(null);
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

  const queryVariables: HomePageQueryVariables = {
    name: searchFilter || null,
    status: statusFilter === 'all' ? null : statusFilter,
    species: speciesFilter === 'all' ? null : speciesFilter,
    gender: genderFilter === 'all' ? null : genderFilter,
    origin: originFilter.trim() || null,
  };
  const { data, previousData, error, loading } = useQuery<
    HomePageQueryData,
    HomePageQueryVariables
  >(HOME_PAGE_QUERY, {
    variables: queryVariables,
  });
  const queryData = data ?? previousData;
  const [toggleCharacterFavorite] = useMutation<
    ToggleCharacterFavoriteData,
    ToggleCharacterFavoriteVariables
  >(TOGGLE_CHARACTER_FAVORITE_MUTATION, {
    update: (cache, { data: mutationData }) => {
      if (!mutationData) {
        return;
      }

      const currentData = cache.readQuery<HomePageQueryData>({
        query: HOME_PAGE_QUERY,
        variables: queryVariables,
      });

      if (!currentData) {
        return;
      }

      cache.writeQuery<HomePageQueryData>({
        query: HOME_PAGE_QUERY,
        variables: queryVariables,
        data: updateCharacterList(
          currentData,
          mutationData.toggleCharacterFavorite,
        ),
      });
    },
  });
  const [addCharacterNote, { loading: isAddingNote }] = useMutation<
    AddCharacterNoteData,
    AddCharacterNoteVariables
  >(ADD_CHARACTER_NOTE_MUTATION, {
    update: (cache, { data: mutationData }) => {
      if (!mutationData) {
        return;
      }

      const currentData = cache.readQuery<HomePageQueryData>({
        query: HOME_PAGE_QUERY,
        variables: queryVariables,
      });

      if (!currentData) {
        return;
      }

      cache.writeQuery<HomePageQueryData>({
        query: HOME_PAGE_QUERY,
        variables: queryVariables,
        data: updateCharacterNotes(currentData, mutationData.addCharacterNote),
      });
    },
  });

  const activeFilterCount =
    (searchFilter ? 1 : 0) +
    (characterFilter !== 'all' ? 1 : 0) +
    (statusFilter !== 'all' ? 1 : 0) +
    (speciesFilter !== 'all' ? 1 : 0) +
    (genderFilter !== 'all' ? 1 : 0) +
    (originFilter.trim() ? 1 : 0);
  const activeFilterLabel = `${activeFilterCount} ${
    activeFilterCount === 1 ? 'Filter' : 'Filters'
  }`;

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

  const starredCharacters = sortCharactersByName(
    queryData.characters.filter((c) => c.isFavorite),
    starredSortOrder,
  );
  const regularCharacters = sortCharactersByName(
    queryData.characters.filter((c) => !c.isFavorite),
    regularSortOrder,
  );
  const visibleStarredCharacters =
    characterFilter === 'others' ? [] : starredCharacters;
  const visibleRegularCharacters =
    characterFilter === 'starred' ? [] : regularCharacters;
  const visibleCharacters = [
    ...visibleStarredCharacters,
    ...visibleRegularCharacters,
  ];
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

  const handleFavoriteToggle = (character: Character) => {
    void toggleCharacterFavorite({
      variables: {
        characterId: character.id,
        isFavorite: !character.isFavorite,
      },
      optimisticResponse: {
        toggleCharacterFavorite: {
          ...character,
          isFavorite: !character.isFavorite,
        },
      },
    });
  };

  const handleFilterPanelToggle = () => {
    if (!showFilters) {
      setDraftStatusFilter(statusFilter);
      setDraftSpeciesFilter(speciesFilter);
      setDraftGenderFilter(genderFilter);
      setDraftOriginFilter(originFilter);
    }

    setShowFilters(!showFilters);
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

  const handleAddNote = async (
    character: CharacterWithNotes,
    content: string,
  ) => {
    const optimisticTimestamp = new Date().toISOString();

    await addCharacterNote({
      variables: {
        characterId: character.id,
        content,
      },
      optimisticResponse: {
        addCharacterNote: {
          id: -Date.now(),
          characterId: character.id,
          content,
          createdAt: optimisticTimestamp,
          updatedAt: optimisticTimestamp,
        },
      },
    });
  };

  return (
    <div className="flex h-screen">
      {/* Left sidebar */}
      <aside className="flex w-96 shrink-0 flex-col border-r border-gray-200 bg-[#FAFAFA]">
        <div className="border-b border-gray-200 p-4">
          <h1 className="text-lg font-bold text-gray-900">
            Rick and Morty list
          </h1>
        </div>

        <div className="space-y-3 p-4">
          <div className="flex items-center gap-2">
            <div className="flex-1">
              <SearchBar value={searchInput} onChange={setSearchInput} />
            </div>
            <button
              type="button"
              onClick={handleFilterPanelToggle}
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

          {showFilters && (
            <CharacterFilterPanel
              characterFilter={characterFilter}
              speciesFilter={draftSpeciesFilter}
              statusFilter={draftStatusFilter}
              genderFilter={draftGenderFilter}
              originFilter={draftOriginFilter}
              onCharacterFilterChange={setCharacterFilter}
              onSpeciesFilterChange={setDraftSpeciesFilter}
              onStatusFilterChange={setDraftStatusFilter}
              onGenderFilterChange={setDraftGenderFilter}
              onOriginFilterChange={setDraftOriginFilter}
              onApply={handleApplyFilters}
              onClear={handleClearFilters}
            />
          )}
        </div>

        <div className="flex-1 overflow-y-auto px-2 pb-4">
          {activeFilterCount > 0 && (
            <p className="px-2 pb-2 text-base font-normal text-[#2563EB]">
              {visibleCharacters.length} Results
            </p>
          )}

          <CharacterSection
            title="STARRED CHARACTERS"
            characters={visibleStarredCharacters}
            sortOrder={starredSortOrder}
            onSortOrderChange={setStarredSortOrder}
            selectedCharacterId={selected?.id ?? null}
            onSelect={setSelectedCharacter}
            onToggleFavorite={handleFavoriteToggle}
          />
          <CharacterSection
            title="CHARACTERS"
            characters={visibleRegularCharacters}
            sortOrder={regularSortOrder}
            onSortOrderChange={setRegularSortOrder}
            selectedCharacterId={selected?.id ?? null}
            onSelect={setSelectedCharacter}
            onToggleFavorite={handleFavoriteToggle}
          />
        </div>
      </aside>

      {/* Right detail panel */}
      <main className="flex flex-1 items-start overflow-y-auto bg-white pt-5">
        {selected ? (
          <CharacterDetail
            character={selected}
            notes={selected.notes}
            onToggleFavorite={handleFavoriteToggle}
            onAddNote={(content) => handleAddNote(selected, content)}
            isAddingNote={isAddingNote}
          />
        ) : (
          <p className="text-gray-400">Select a character to view details</p>
        )}
      </main>
    </div>
  );
};

type CharacterSectionProps = {
  title: string;
  characters: CharacterWithNotes[];
  sortOrder: SortOrder;
  onSortOrderChange: (sortOrder: SortOrder) => void;
  selectedCharacterId: number | null;
  onSelect: (character: CharacterWithNotes) => void;
  onToggleFavorite: (character: Character) => void;
};

const CharacterSection = ({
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
      {characters.length === 0 && (
        <p className="px-2 text-xs text-gray-400">No characters found.</p>
      )}
    </section>
  );
};

export default HomePage;
