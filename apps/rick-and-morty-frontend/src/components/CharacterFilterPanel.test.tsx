import { fireEvent, render, screen, within } from '@testing-library/react';
import { vi } from 'vitest';
import { CharacterFilterPanel } from './CharacterFilterPanel';

describe('CharacterFilterPanel', () => {
  it('renders species as fixed options, keeps option buttons aligned, and disables apply styling until a filter is selected', () => {
    const onCharacterFilterChange = vi.fn();
    const onSpeciesFilterChange = vi.fn();
    const onStatusFilterChange = vi.fn();
    const onGenderFilterChange = vi.fn();
    const onOriginFilterChange = vi.fn();
    const onApply = vi.fn();
    const onClear = vi.fn();

    render(
      <CharacterFilterPanel
        characterFilter="all"
        speciesFilter="all"
        statusFilter="all"
        genderFilter="all"
        originFilter=""
        onCharacterFilterChange={onCharacterFilterChange}
        onSpeciesFilterChange={onSpeciesFilterChange}
        onStatusFilterChange={onStatusFilterChange}
        onGenderFilterChange={onGenderFilterChange}
        onOriginFilterChange={onOriginFilterChange}
        onApply={onApply}
        onClear={onClear}
      />,
    );

    expect(screen.getByRole('button', { name: 'Filter' })).toHaveClass(
      'bg-[#F3F4F6]',
    );
    expect(
      screen.getByRole('button', { name: 'Clear filters' }),
    ).toBeDisabled();
    expect(
      screen.queryByRole('textbox', { name: 'Species' }),
    ).not.toBeInTheDocument();
    const speciesGroup = screen.getByRole('group', { name: 'Species' });

    expect(
      within(speciesGroup).getByRole('button', { name: 'All' }),
    ).toBeInTheDocument();
    expect(
      within(speciesGroup).getByRole('button', { name: 'Human' }),
    ).toBeInTheDocument();
    expect(
      within(speciesGroup).getByRole('button', { name: 'Alien' }),
    ).toBeInTheDocument();

    const genderGroup = screen.getByRole('group', { name: 'Gender' });

    expect(genderGroup).toHaveClass('grid-cols-3');
    expect(genderGroup).toHaveClass('gap-2');

    fireEvent.click(
      within(speciesGroup).getByRole('button', { name: 'Alien' }),
    );

    expect(onSpeciesFilterChange).toHaveBeenCalledWith('Alien');
  });

  it('shows the apply button in purple when a draft filter is active', () => {
    const onCharacterFilterChange = vi.fn();
    const onSpeciesFilterChange = vi.fn();
    const onStatusFilterChange = vi.fn();
    const onGenderFilterChange = vi.fn();
    const onOriginFilterChange = vi.fn();
    const onApply = vi.fn();
    const onClear = vi.fn();

    render(
      <CharacterFilterPanel
        characterFilter="all"
        speciesFilter="Human"
        statusFilter="all"
        genderFilter="all"
        originFilter=""
        onCharacterFilterChange={onCharacterFilterChange}
        onSpeciesFilterChange={onSpeciesFilterChange}
        onStatusFilterChange={onStatusFilterChange}
        onGenderFilterChange={onGenderFilterChange}
        onOriginFilterChange={onOriginFilterChange}
        onApply={onApply}
        onClear={onClear}
      />,
    );

    expect(screen.getByRole('button', { name: 'Filter' })).toHaveClass(
      'bg-[#5A3696]',
    );
    expect(
      screen.getByRole('button', { name: 'Clear filters' }),
    ).not.toBeDisabled();
  });

  it('calls clear when the clear filters button is pressed', () => {
    const onCharacterFilterChange = vi.fn();
    const onSpeciesFilterChange = vi.fn();
    const onStatusFilterChange = vi.fn();
    const onGenderFilterChange = vi.fn();
    const onOriginFilterChange = vi.fn();
    const onApply = vi.fn();
    const onClear = vi.fn();

    render(
      <CharacterFilterPanel
        characterFilter="starred"
        speciesFilter="Human"
        statusFilter="Alive"
        genderFilter="Female"
        originFilter="Earth"
        onCharacterFilterChange={onCharacterFilterChange}
        onSpeciesFilterChange={onSpeciesFilterChange}
        onStatusFilterChange={onStatusFilterChange}
        onGenderFilterChange={onGenderFilterChange}
        onOriginFilterChange={onOriginFilterChange}
        onApply={onApply}
        onClear={onClear}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));

    expect(onClear).toHaveBeenCalledTimes(1);
  });
});
