import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useCharacterFilters } from './useCharacterFilters';
import type { CharacterWithNotes } from './types';

const characters: CharacterWithNotes[] = [
  {
    id: 1,
    name: 'Rick Sanchez',
    species: 'Human',
    status: 'Alive',
    gender: 'Male',
    origin: 'Earth (C-137)',
    image: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
    isFavorite: false,
    notes: [],
  },
  {
    id: 2,
    name: 'Morty Smith',
    species: 'Human',
    status: 'Alive',
    gender: 'Male',
    origin: 'Earth (Replacement Dimension)',
    image: 'https://rickandmortyapi.com/api/character/avatar/2.jpeg',
    isFavorite: true,
    notes: [],
  },
  {
    id: 3,
    name: 'Beth Smith',
    species: 'Human',
    status: 'Alive',
    gender: 'Female',
    origin: 'Earth (Replacement Dimension)',
    image: 'https://rickandmortyapi.com/api/character/avatar/4.jpeg',
    isFavorite: true,
    notes: [],
  },
];

describe('useCharacterFilters', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('debounces the applied search query variables', async () => {
    const { result } = renderHook(() => useCharacterFilters());

    act(() => {
      result.current.setSearchInput('Beth');
    });

    expect(result.current.searchInput).toBe('Beth');
    expect(result.current.queryVariables.name).toBeNull();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(299);
    });

    expect(result.current.queryVariables.name).toBeNull();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(1);
    });

    expect(result.current.queryVariables.name).toBe('Beth');
    expect(result.current.activeFilterCount).toBe(1);
    expect(result.current.activeFilterLabel).toBe('1 Filter');
  });

  it('reopens the filter panel with draft values seeded from the applied filters', () => {
    const { result } = renderHook(() => useCharacterFilters());

    act(() => {
      result.current.handleFilterPanelToggle();
    });

    act(() => {
      result.current.filterPanelProps.onStatusFilterChange('Alive');
      result.current.filterPanelProps.onSpeciesFilterChange('Human');
      result.current.filterPanelProps.onGenderFilterChange('Female');
      result.current.filterPanelProps.onOriginFilterChange('Replacement');
    });

    act(() => {
      result.current.filterPanelProps.onApply();
    });

    expect(result.current.showFilters).toBe(false);
    expect(result.current.queryVariables.status).toBe('Alive');
    expect(result.current.queryVariables.species).toBe('Human');
    expect(result.current.queryVariables.gender).toBe('Female');
    expect(result.current.queryVariables.origin).toBe('Replacement');

    act(() => {
      result.current.handleFilterPanelToggle();
    });

    expect(result.current.showFilters).toBe(true);
    expect(result.current.filterPanelProps.statusFilter).toBe('Alive');
    expect(result.current.filterPanelProps.speciesFilter).toBe('Human');
    expect(result.current.filterPanelProps.genderFilter).toBe('Female');
    expect(result.current.filterPanelProps.originFilter).toBe('Replacement');
  });

  it('clears both applied and draft filters and closes the panel', () => {
    const { result } = renderHook(() => useCharacterFilters());

    act(() => {
      result.current.handleFilterPanelToggle();
    });

    act(() => {
      result.current.filterPanelProps.onCharacterFilterChange('starred');
      result.current.filterPanelProps.onStatusFilterChange('Alive');
      result.current.filterPanelProps.onSpeciesFilterChange('Human');
      result.current.filterPanelProps.onGenderFilterChange('Female');
      result.current.filterPanelProps.onOriginFilterChange('Replacement');
    });

    act(() => {
      result.current.filterPanelProps.onApply();
    });

    expect(result.current.activeFilterCount).toBe(5);

    act(() => {
      result.current.handleFilterPanelToggle();
      result.current.filterPanelProps.onClear();
    });

    expect(result.current.showFilters).toBe(false);
    expect(result.current.activeFilterCount).toBe(0);
    expect(result.current.queryVariables).toEqual({
      name: null,
      status: null,
      species: null,
      gender: null,
      origin: null,
    });
    expect(result.current.filterPanelProps.characterFilter).toBe('all');
    expect(result.current.filterPanelProps.statusFilter).toBe('all');
    expect(result.current.filterPanelProps.speciesFilter).toBe('all');
    expect(result.current.filterPanelProps.genderFilter).toBe('all');
    expect(result.current.filterPanelProps.originFilter).toBe('');
  });

  it('builds visible sections using the active character filter and sort order', () => {
    const { result } = renderHook(() => useCharacterFilters());

    act(() => {
      result.current.setStarredSortOrder('desc');
      result.current.filterPanelProps.onCharacterFilterChange('starred');
    });

    const sections = result.current.buildCharacterSections(characters);

    expect(
      sections.visibleStarredCharacters.map((character) => character.name),
    ).toEqual(['Morty Smith', 'Beth Smith']);
    expect(sections.visibleRegularCharacters).toEqual([]);
    expect(
      sections.visibleCharacters.map((character) => character.name),
    ).toEqual(['Morty Smith', 'Beth Smith']);
  });
});
