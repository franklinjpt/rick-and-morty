import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CharacterSection } from './CharacterSection';
import type { CharacterWithNotes } from './types';

const beth: CharacterWithNotes = {
  id: 3,
  name: 'Beth Smith',
  species: 'Human',
  status: 'Alive',
  gender: 'Female',
  origin: 'Earth (Replacement Dimension)',
  image: 'https://rickandmortyapi.com/api/character/avatar/4.jpeg',
  isFavorite: true,
  notes: [],
};

const morty: CharacterWithNotes = {
  id: 2,
  name: 'Morty Smith',
  species: 'Human',
  status: 'Alive',
  gender: 'Male',
  origin: 'Earth (Replacement Dimension)',
  image: 'https://rickandmortyapi.com/api/character/avatar/2.jpeg',
  isFavorite: true,
  notes: [],
};

describe('CharacterSection', () => {
  it('renders the empty state and disables sorting when there are not enough characters', () => {
    render(
      <CharacterSection
        title="STARRED CHARACTERS"
        characters={[]}
        sortOrder="asc"
        onSortOrderChange={vi.fn()}
        selectedCharacterId={null}
        onSelect={vi.fn()}
        onToggleFavorite={vi.fn()}
      />,
    );

    expect(screen.getByText('STARRED CHARACTERS(0)')).toBeInTheDocument();
    expect(screen.getByText('No characters found.')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Sort STARRED CHARACTERS A-Z' }),
    ).toBeDisabled();
    expect(
      screen.getByRole('button', { name: 'Sort STARRED CHARACTERS Z-A' }),
    ).toBeDisabled();
  });

  it('delegates sort, select, and favorite actions for the rendered characters', () => {
    const onSortOrderChange = vi.fn();
    const onSelect = vi.fn();
    const onToggleFavorite = vi.fn();

    render(
      <CharacterSection
        title="STARRED CHARACTERS"
        characters={[beth, morty]}
        sortOrder="asc"
        onSortOrderChange={onSortOrderChange}
        selectedCharacterId={beth.id}
        onSelect={onSelect}
        onToggleFavorite={onToggleFavorite}
      />,
    );

    fireEvent.click(
      screen.getByRole('button', { name: 'Sort STARRED CHARACTERS Z-A' }),
    );
    fireEvent.click(screen.getByRole('button', { name: /Beth Smith Human/i }));
    fireEvent.click(
      screen.getByRole('button', {
        name: 'Remove Beth Smith from favorites',
      }),
    );

    expect(onSortOrderChange).toHaveBeenCalledWith('desc');
    expect(onSelect).toHaveBeenCalledWith(beth);
    expect(onToggleFavorite).toHaveBeenCalledWith(beth);
    expect(
      screen.getByRole('button', { name: 'Sort STARRED CHARACTERS A-Z' }),
    ).toHaveAttribute('aria-pressed', 'true');
  });
});
