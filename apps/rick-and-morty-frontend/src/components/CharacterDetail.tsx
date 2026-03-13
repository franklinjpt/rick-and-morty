import type { Character, Note } from '@rick-and-morty/shared';
import { StatusBadge } from './StatusBadge';
import { CharacterDetailHeader } from './character-detail/CharacterDetailHeader';
import { CharacterDetailRow } from './character-detail/CharacterDetailRow';
import { CharacterNotesSection } from './character-detail/CharacterNotesSection';

type CharacterDetailProps = {
  character: Character;
  notes: Note[];
  onToggleFavorite: (character: Character) => void;
  onAddNote: (content: string) => Promise<void>;
  isAddingNote: boolean;
};

export const CharacterDetail = ({
  character,
  notes,
  onToggleFavorite,
  onAddNote,
  isAddingNote,
}: CharacterDetailProps) => {
  return (
    <div className="w-full flex flex-col p-10">
      <CharacterDetailHeader
        character={character}
        onToggleFavorite={onToggleFavorite}
      />

      <div className="w-full space-y-4">
        <CharacterDetailRow label="Species" value={character.species} />
        <CharacterDetailRow label="Status">
          <StatusBadge status={character.status} />
        </CharacterDetailRow>
        <CharacterDetailRow label="Gender" value={character.gender} />
        <CharacterDetailRow label="Origin" value={character.origin} />
        <CharacterNotesSection
          character={character}
          notes={notes}
          onAddNote={onAddNote}
          isAddingNote={isAddingNote}
        />
      </div>
    </div>
  );
};
