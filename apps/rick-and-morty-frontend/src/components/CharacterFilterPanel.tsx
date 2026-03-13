type FilterOption = {
  label: string;
  value: string;
};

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
      <p className="mb-2 text-xs font-medium text-gray-500">{label}</p>
      <div className="flex gap-1">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => onSelect(option.value)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              selected === option.value
                ? 'bg-indigo-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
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

const speciesOptions: FilterOption[] = [
  { label: 'All', value: 'all' },
  { label: 'Human', value: 'Human' },
  { label: 'Alien', value: 'Alien' },
];

type CharacterFilterPanelProps = {
  characterFilter: string;
  speciesFilter: string;
  onCharacterFilterChange: (value: string) => void;
  onSpeciesFilterChange: (value: string) => void;
  onApply: () => void;
};

export const CharacterFilterPanel = ({
  characterFilter,
  speciesFilter,
  onCharacterFilterChange,
  onSpeciesFilterChange,
  onApply,
}: CharacterFilterPanelProps) => {
  return (
    <div className="space-y-4 rounded-xl bg-white p-4 shadow-lg ring-1 ring-gray-100">
      <FilterGroup
        label="Character"
        options={characterOptions}
        selected={characterFilter}
        onSelect={onCharacterFilterChange}
      />
      <FilterGroup
        label="Species"
        options={speciesOptions}
        selected={speciesFilter}
        onSelect={onSpeciesFilterChange}
      />
      <button
        type="button"
        onClick={onApply}
        className="w-full rounded-lg bg-indigo-600 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
      >
        Filter
      </button>
    </div>
  );
};
