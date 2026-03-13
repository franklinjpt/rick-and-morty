import type { Character } from '@rick-and-morty/shared';
import type { DatabaseModels } from '../db/models/index.js';

const mapCharacter = (
  character: DatabaseModels['Character']['prototype'],
): Character => ({
  id: character.id,
  name: character.name,
  species: character.species,
  status: character.status,
  gender: character.gender,
  origin: character.origin,
  image: character.image,
  isFavorite: character.isFavorite,
});

export const createCharacterService = (models: DatabaseModels) => ({
  listCharacters: async (): Promise<Character[]> => {
    const characters = await models.Character.findAll({
      order: [['id', 'ASC']],
    });

    return characters.map(mapCharacter);
  },
  toggleCharacterFavorite: async (
    characterId: number,
    isFavorite: boolean,
  ): Promise<Character> => {
    const character = await models.Character.findByPk(characterId);

    if (!character) {
      throw new Error(`Character ${characterId} was not found.`);
    }

    character.isFavorite = isFavorite;
    await character.save();

    return mapCharacter(character);
  },
});
