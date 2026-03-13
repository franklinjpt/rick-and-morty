import type { Character } from '@rick-and-morty/shared';
import type { DatabaseModels } from '../db/models/index.js';

export const createCharacterService = (models: DatabaseModels) => ({
  listCharacters: async (): Promise<Character[]> => {
    const characters = await models.Character.findAll({
      order: [['id', 'ASC']],
    });

    return characters.map((character) => ({
      id: character.id,
      name: character.name,
      species: character.species,
      status: character.status,
      gender: character.gender,
      origin: character.origin,
      image: character.image,
    }));
  },
});
