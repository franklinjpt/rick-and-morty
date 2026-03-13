import type { CharacterGender, CharacterStatus } from '@rick-and-morty/shared';

type FilterOption = {
  label: string;
  value: string;
};

export type CharacterSpeciesFilter = 'all' | 'Human' | 'Alien';

type FilterGroupProps = {
  label: string;
  options: FilterOption[];
  selected: string;
  onSelect: (value: string) => void;
};

const FilterGroup = ({
  label,
  options,
  selected,
  onSelect,
}: FilterGroupProps) => {
  return (
    <div>
      <p className="mb-2 text-sm font-medium text-[#6B7280]">{label}</p>
      <div role="group" aria-label={label} className="grid grid-cols-3 gap-2">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => onSelect(option.value)}
            className={`min-h-9 w-full rounded-lg border px-3 py-2 text-sm font-medium leading-5 transition-colors ${
              selected === option.value
                ? 'border-[#D8C4F7] bg-[#EEE3FF] text-[#5A3696]'
                : 'border-[#E5E7EB] bg-white text-[#6B7280] hover:border-[#D8C4F7] hover:text-[#5A3696]'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
};

const characterOptions: FilterOption[] = [
  { label: 'All', value: 'all' },
  { label: 'Starred', value: 'starred' },
  { label: 'Others', value: 'others' },
];

const statusOptions: FilterOption[] = [
  { label: 'All', value: 'all' },
  { label: 'Alive', value: 'Alive' },
  { label: 'Dead', value: 'Dead' },
  { label: 'Unknown', value: 'unknown' },
];

const genderOptions: FilterOption[] = [
  { label: 'All', value: 'all' },
  { label: 'Female', value: 'Female' },
  { label: 'Male', value: 'Male' },
  { label: 'Genderless', value: 'Genderless' },
  { label: 'Unknown', value: 'unknown' },
];

const speciesOptions: FilterOption[] = [
  { label: 'All', value: 'all' },
  { label: 'Human', value: 'Human' },
  { label: 'Alien', value: 'Alien' },
];

type CharacterFilterPanelProps = {
  characterFilter: 'all' | 'starred' | 'others';
  speciesFilter: CharacterSpeciesFilter;
  statusFilter: 'all' | CharacterStatus;
  genderFilter: 'all' | CharacterGender;
  originFilter: string;
  onCharacterFilterChange: (value: 'all' | 'starred' | 'others') => void;
  onSpeciesFilterChange: (value: CharacterSpeciesFilter) => void;
  onStatusFilterChange: (value: 'all' | CharacterStatus) => void;
  onGenderFilterChange: (value: 'all' | CharacterGender) => void;
  onOriginFilterChange: (value: string) => void;
  onApply: () => void;
  onClear: () => void;
};

export const CharacterFilterPanel = ({
  characterFilter,
  speciesFilter,
  statusFilter,
  genderFilter,
  originFilter,
  onCharacterFilterChange,
  onSpeciesFilterChange,
  onStatusFilterChange,
  onGenderFilterChange,
  onOriginFilterChange,
  onApply,
  onClear,
}: CharacterFilterPanelProps) => {
  const hasActiveDraftFilters =
    characterFilter !== 'all' ||
    speciesFilter !== 'all' ||
    statusFilter !== 'all' ||
    genderFilter !== 'all' ||
    originFilter.trim().length > 0;

  return (
    <div className="overflow-hidden rounded-lg border border-[#E5E7EB] bg-white shadow-[0_4px_6px_-2px_rgba(0,0,0,0.08),0_10px_15px_-3px_rgba(0,0,0,0.12),0_0_0_1px_rgba(0,0,0,0.05)]">
      <div className="space-y-6 p-6">
        <FilterGroup
          label="Character"
          options={characterOptions}
          selected={characterFilter}
          onSelect={(value) =>
            onCharacterFilterChange(value as 'all' | 'starred' | 'others')
          }
        />
        <FilterGroup
          label="Status"
          options={statusOptions}
          selected={statusFilter}
          onSelect={(value) =>
            onStatusFilterChange(value as 'all' | CharacterStatus)
          }
        />
        <FilterGroup
          label="Gender"
          options={genderOptions}
          selected={genderFilter}
          onSelect={(value) =>
            onGenderFilterChange(value as 'all' | CharacterGender)
          }
        />
        <FilterGroup
          label="Species"
          options={speciesOptions}
          selected={speciesFilter}
          onSelect={(value) =>
            onSpeciesFilterChange(value as CharacterSpeciesFilter)
          }
        />
        <div>
          <label
            htmlFor="origin-filter"
            className="mb-2 block text-sm font-medium text-[#6B7280]"
          >
            Origin
          </label>
          <input
            id="origin-filter"
            type="text"
            value={originFilter}
            onChange={(event) => onOriginFilterChange(event.target.value)}
            placeholder="Earth, Gazorpazorp..."
            className="w-full rounded-lg border border-[#D8C4F7] bg-white px-3 py-2.5 text-sm text-[#5A3696] placeholder-[#9CA3AF] outline-none transition-shadow focus:border-[#8054C7] focus:ring-2 focus:ring-[#EEE3FF]"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onClear}
            disabled={!hasActiveDraftFilters}
            className={`rounded-lg border px-4 py-2 text-sm font-medium leading-5 transition-colors ${
              hasActiveDraftFilters
                ? 'border-[#D8C4F7] bg-white text-[#5A3696] hover:bg-[#EEE3FF]'
                : 'border-[#E5E7EB] bg-[#F9FAFB] text-[#9CA3AF]'
            }`}
          >
            Clear filters
          </button>
          <button
            type="button"
            onClick={onApply}
            className={`rounded-lg px-4 py-2 text-sm font-medium leading-5 transition-colors ${
              hasActiveDraftFilters
                ? 'bg-[#5A3696] text-white hover:bg-[#8054C7]'
                : 'bg-[#F3F4F6] text-[#6B7280] hover:bg-[#E5E7EB]'
            }`}
          >
            Filter
          </button>
        </div>
      </div>
    </div>
  );
};
