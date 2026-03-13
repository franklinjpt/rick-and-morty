import type { Note } from '@rick-and-morty/shared';
import type { DatabaseModels } from '../db/models/index.js';

const mapNote = (note: DatabaseModels['Note']['prototype']): Note => ({
  id: note.id,
  characterId: note.characterId,
  content: note.content,
  createdAt: note.createdAt.toISOString(),
  updatedAt: note.updatedAt.toISOString(),
});

export const createNoteService = (models: DatabaseModels) => ({
  listCharacterNotes: async (characterId: number): Promise<Note[]> => {
    const notes = await models.Note.findAll({
      where: {
        characterId,
      },
      order: [
        ['createdAt', 'DESC'],
        ['id', 'DESC'],
      ],
    });

    return notes.map(mapNote);
  },
  addCharacterNote: async (
    characterId: number,
    content: string,
  ): Promise<Note> => {
    const trimmedContent = content.trim();

    if (!trimmedContent) {
      throw new Error('Note content cannot be empty.');
    }

    const character = await models.Character.findByPk(characterId);

    if (!character) {
      throw new Error(`Character ${characterId} was not found.`);
    }

    const note = await models.Note.create({
      characterId,
      content: trimmedContent,
    });

    return mapNote(note);
  },
});
