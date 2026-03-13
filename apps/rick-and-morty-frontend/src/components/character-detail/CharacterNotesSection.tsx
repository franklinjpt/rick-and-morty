import { useState } from 'react';
import type { Character, Note } from '@rick-and-morty/shared';

type CharacterNotesSectionProps = {
  character: Character;
  notes: Note[];
  onAddNote: (content: string) => Promise<void>;
  isAddingNote: boolean;
};

export const CharacterNotesSection = ({
  character,
  notes,
  onAddNote,
  isAddingNote,
}: CharacterNotesSectionProps) => {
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
    <section className="rounded-2xl border border-gray-200 p-4">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-gray-700">Notes</span>
        <span className="rounded-full bg-white/80 px-2 py-0.5 text-xs font-semibold text-[#7A58B2] ring-1 ring-[#D8C4F7]">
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
            className="w-full rounded-xl border border-[#D8C4F7] bg-white px-3 py-2 text-sm text-gray-900 shadow-sm outline-none transition focus:border-[#B89BEA] focus:ring-2 focus:ring-[#D8C4F7]"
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
                className="rounded-xl border border-[#D8C4F7] bg-[#EEE3FF] px-3 py-2"
              >
                <p className="text-sm text-gray-800">{note.content}</p>
              </div>
            ))
          ) : (
            <p className="text-sm text-gray-500">
              No notes yet for this character.
            </p>
          )}
        </div>
      </div>
    </section>
  );
};
