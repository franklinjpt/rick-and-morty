import { useState } from 'react';
import type { Character, Note } from '@rick-and-morty/shared';
import { Heart } from 'lucide-react';
import { StatusBadge } from './StatusBadge';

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
  const [noteContent, setNoteContent] = useState('');
  const canAddNote = noteContent.trim().length > 0 && !isAddingNote;

  const handleAddNote = () => {
    const trimmedNote = noteContent.trim();

    if (!trimmedNote) {
      return;
    }

    void onAddNote(trimmedNote).then(() => {
      setNoteContent('');
    });
  };

  return (
    <div className="w-full flex flex-col p-10">
      <div className="relative h-20 w-20">
        {character.image ? (
          <img
            src={character.image}
            alt={character.name}
            className="h-20 w-20 rounded-full object-cover shadow-md"
          />
        ) : (
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-gray-200 text-2xl font-bold text-gray-500">
            {character.name.charAt(0)}
          </div>
        )}
        <button
          type="button"
          onClick={() => onToggleFavorite(character)}
          aria-label={
            character.isFavorite
              ? `Remove ${character.name} from favorites`
              : `Add ${character.name} to favorites`
          }
          className="absolute bottom-0 right-0 rounded-full bg-white p-1.5 text-gray-400 shadow-md ring-1 ring-gray-200 transition-colors hover:text-green-500"
        >
          <Heart
            className={`h-4 w-4 ${
              character.isFavorite
                ? 'fill-green-500 text-green-500'
                : 'text-gray-300'
            }`}
          />
        </button>
      </div>

      <h2 className="text-2xl mt-2 mb-5 font-bold text-gray-900">
        {character.name}
      </h2>

      <div className="w-full space-y-4">
        <DetailRow label="Species" value={character.species} />
        <DetailRow label="Status">
          <StatusBadge status={character.status} />
        </DetailRow>
        <DetailRow label="Gender" value={character.gender} />
        <DetailRow label="Origin" value={character.origin} />
        <div className="border-b border-gray-100 pb-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">Notes</span>
            <span className="text-xs font-medium text-gray-400">
              {notes.length}
            </span>
          </div>
          <div className="mt-3 space-y-3">
            <label className="block">
              <span className="sr-only">Add a note for {character.name}</span>
              <textarea
                value={noteContent}
                onChange={(event) => setNoteContent(event.target.value)}
                placeholder={`Add a note for ${character.name}`}
                rows={3}
                className="w-full rounded-xl border border-gray-200 px-3 py-2 text-sm text-gray-900 shadow-sm outline-none transition focus:border-green-400 focus:ring-2 focus:ring-green-100"
              />
            </label>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleAddNote}
                disabled={!canAddNote}
                className={`rounded-lg px-4 py-2 text-sm font-semibold text-white transition ${
                  canAddNote
                    ? 'bg-green-600 hover:bg-green-500'
                    : 'cursor-not-allowed bg-gray-300'
                }`}
              >
                {isAddingNote ? 'Adding...' : 'Add note'}
              </button>
            </div>
            <div className="space-y-2">
              {notes.length > 0 ? (
                notes.map((note) => (
                  <div
                    key={note.id}
                    className="rounded-xl border border-gray-200 bg-gray-50 px-3 py-2"
                  >
                    <p className="text-sm text-gray-800">{note.content}</p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-400">
                  No notes yet for this character.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

type DetailRowProps = {
  label: string;
  value?: string;
  children?: React.ReactNode;
};

const DetailRow = ({ label, value, children }: DetailRowProps) => {
  return (
    <div className="flex flex-col justify-between border-b border-gray-100 pb-3">
      <span className="text-sm text-gray-500">{label}</span>
      {children ?? (
        <span className="text-sm font-medium text-gray-900">{value}</span>
      )}
    </div>
  );
};
