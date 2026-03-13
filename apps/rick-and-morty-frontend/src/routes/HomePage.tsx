import { useState } from 'react';
import { SlidersHorizontal } from 'lucide-react';
import { useQuery } from '@apollo/client/react';
import type { Character, HealthStatus } from '@rick-and-morty/shared';
import { HOME_PAGE_QUERY } from '../graphql/homePageQuery';
import { SearchBar } from '../components/SearchBar';
import { CharacterListItem } from '../components/CharacterListItem';
import { CharacterDetail } from '../components/CharacterDetail';
import { CharacterFilterPanel } from '../components/CharacterFilterPanel';

type HomePageQueryData = {
  health: HealthStatus;
  characters: Character[];
};

export const HomePage = () => {
  const { data, error, loading } = useQuery<HomePageQueryData>(HOME_PAGE_QUERY);
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(
    null,
  );
  const [search, setSearch] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [characterFilter, setCharacterFilter] = useState('all');
  const [speciesFilter, setSpeciesFilter] = useState('all');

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

  const selected = selectedCharacter ?? filteredCharacters[0] ?? null;

  return (
    <div className="flex h-screen">
      {/* Left sidebar */}
      <aside className="flex w-96 shrink-0 flex-col border-r border-gray-200 bg-white">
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
              {filteredCharacters.length} Results
            </p>
          )}

          <div className="space-y-0.5">
            {filteredCharacters.map((character) => (
              <CharacterListItem
                key={character.id}
                character={character}
                isSelected={selected?.id === character.id}
                onSelect={setSelectedCharacter}
              />
            ))}
          </div>
        </div>
      </aside>

      {/* Right detail panel */}
      <main className="flex flex-1 items-start justify-center overflow-y-auto bg-gray-50 pt-20">
        {selected ? (
          <CharacterDetail character={selected} />
        ) : (
          <p className="text-gray-400">Select a character to view details</p>
        )}
      </main>
    </div>
  );
};

export default HomePage;
