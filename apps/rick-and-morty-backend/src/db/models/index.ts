import { Sequelize } from 'sequelize';
import { CharacterModel, initCharacterModel } from './Character.js';
import { NoteModel, initNoteModel } from './Note.js';

export type DatabaseModels = {
  Character: typeof CharacterModel;
  Note: typeof NoteModel;
};

export const registerModels = (sequelize: Sequelize): DatabaseModels => {
  const Character = initCharacterModel(sequelize);
  const Note = initNoteModel(sequelize);

  Character.hasMany(Note, {
    foreignKey: 'characterId',
    as: 'notes',
  });
  Note.belongsTo(Character, {
    foreignKey: 'characterId',
    as: 'character',
  });

  return {
    Character,
    Note,
  };
};
