import { useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { useMutation, useQuery } from '@apollo/client/react';
import type { Character, HealthStatus } from '@rick-and-morty/shared';
import { HOME_PAGE_QUERY } from '../graphql/homePageQuery';
import { TOGGLE_CHARACTER_FAVORITE_MUTATION } from '../graphql/toggleCharacterFavoriteMutation';
import { SearchBar } from '../components/SearchBar';
import { CharacterListItem } from '../components/CharacterListItem';
import { CharacterDetail } from '../components/CharacterDetail';
import { CharacterFilterPanel } from '../components/CharacterFilterPanel';

type HomePageQueryData = {
  health: HealthStatus;
  characters: Character[];
};

type ToggleCharacterFavoriteData = {
  toggleCharacterFavorite: Character;
};

type ToggleCharacterFavoriteVariables = {
  characterId: number;
  isFavorite: boolean;
};

const updateCharacterList = (
  currentData: HomePageQueryData,
  updatedCharacter: Character,
): HomePageQueryData => ({
  ...currentData,
  characters: currentData.characters.map((character) =>
    character.id === updatedCharacter.id ? updatedCharacter : character,
  ),
});

export const HomePage = () => {
  const { data, error, loading } = useQuery<HomePageQueryData>(HOME_PAGE_QUERY);
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(
    null,
  );
  const [search, setSearch] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [characterFilter, setCharacterFilter] = useState('all');
  const [speciesFilter, setSpeciesFilter] = useState('all');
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
      });

      if (!currentData) {
        return;
      }

      cache.writeQuery<HomePageQueryData>({
        query: HOME_PAGE_QUERY,
        data: updateCharacterList(
          currentData,
          mutationData.toggleCharacterFavorite,
        ),
      });
    },
  });

  const activeFilterCount =
    (characterFilter !== 'all' ? 1 : 0) + (speciesFilter !== 'all' ? 1 : 0);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <p className="text-lg text-gray-500">
          Connecting to the GraphQL universe...
        </p>
      </div>
    );
  }

  if (error || !data) {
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

  const filteredCharacters = data.characters.filter((c) => {
    const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase());
    const matchesSpecies =
      speciesFilter === 'all' || c.species === speciesFilter;
    return matchesSearch && matchesSpecies;
  });
  const starredCharacters = filteredCharacters.filter((c) => c.isFavorite);
  const regularCharacters = filteredCharacters.filter((c) => !c.isFavorite);
  const visibleStarredCharacters =
    characterFilter === 'others' ? [] : starredCharacters;
  const visibleRegularCharacters =
    characterFilter === 'starred' ? [] : regularCharacters;
  const visibleCharacters = [
    ...visibleStarredCharacters,
    ...visibleRegularCharacters,
  ];
  const selectedCharacterFromQuery = selectedCharacter
    ? (data.characters.find(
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
              <SearchBar value={search} onChange={setSearch} />
            </div>
            <button
              type="button"
              onClick={() => setShowFilters(!showFilters)}
              aria-label="Toggle filters"
              className="relative rounded-lg bg-gray-100 p-2.5 text-gray-500 transition-colors hover:bg-gray-200"
            >
              <SlidersHorizontal className="h-4 w-4" />
              {activeFilterCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>

          {showFilters && (
            <CharacterFilterPanel
              characterFilter={characterFilter}
              speciesFilter={speciesFilter}
              onCharacterFilterChange={setCharacterFilter}
              onSpeciesFilterChange={setSpeciesFilter}
              onApply={() => setShowFilters(false)}
            />
          )}
        </div>

        <div className="flex-1 overflow-y-auto px-2 pb-4">
          {activeFilterCount > 0 && (
            <p className="px-2 pb-2 text-xs font-medium text-indigo-600">
              {visibleCharacters.length} Results
            </p>
          )}

          <CharacterSection
            title="STARRED CHARACTERS"
            characters={visibleStarredCharacters}
            selectedCharacterId={selected?.id ?? null}
            onSelect={setSelectedCharacter}
            onToggleFavorite={handleFavoriteToggle}
          />
          <CharacterSection
            title="CHARACTERS"
            characters={visibleRegularCharacters}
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
            onToggleFavorite={handleFavoriteToggle}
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
  characters: Character[];
  selectedCharacterId: number | null;
  onSelect: (character: Character) => void;
  onToggleFavorite: (character: Character) => void;
};

const CharacterSection = ({
  title,
  characters,
  selectedCharacterId,
  onSelect,
  onToggleFavorite,
}: CharacterSectionProps) => {
  return (
    <section className="pb-4">
      <h2 className="px-2 pb-2 text-xs font-semibold tracking-wide text-gray-500">
        {`${title}(${characters.length})`}
      </h2>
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
