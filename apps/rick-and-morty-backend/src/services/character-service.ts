import type { Character, CharacterFilters } from '@rick-and-morty/shared';
import { Op } from 'sequelize';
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

type CharacterCacheClient = {
  get: (key: string) => Promise<string | null>;
  setEx: (key: string, ttlSeconds: number, value: string) => Promise<unknown>;
  scanIterator: (options: {
    MATCH: string;
    COUNT?: number;
  }) => AsyncIterable<string | string[]>;
  del: (key: string) => Promise<number>;
};

const CHARACTER_SEARCH_CACHE_KEY_PREFIX = 'characters:search:';
const CHARACTER_SEARCH_CACHE_TTL_SECONDS = 300;

const normalizeFilters = (filters?: CharacterFilters): CharacterFilters => ({
  ...(filters?.name?.trim() ? { name: filters.name.trim() } : {}),
  ...(filters?.status ? { status: filters.status } : {}),
  ...(filters?.species?.trim() ? { species: filters.species.trim() } : {}),
  ...(filters?.gender ? { gender: filters.gender } : {}),
  ...(filters?.origin?.trim() ? { origin: filters.origin.trim() } : {}),
});

const buildCharacterSearchCacheKey = (filters?: CharacterFilters) =>
  `${CHARACTER_SEARCH_CACHE_KEY_PREFIX}${JSON.stringify({
    name: filters?.name?.toLowerCase() ?? '',
    status: filters?.status ?? '',
    species: filters?.species?.toLowerCase() ?? '',
    gender: filters?.gender ?? '',
    origin: filters?.origin?.toLowerCase() ?? '',
  })}`;

const createCharacterWhere = (filters?: CharacterFilters) => ({
  ...(filters?.name
    ? {
        name: {
          [Op.iLike]: `%${filters.name}%`,
        },
      }
    : {}),
  ...(filters?.status ? { status: filters.status } : {}),
  ...(filters?.species
    ? {
        species: {
          [Op.iLike]: `%${filters.species}%`,
        },
      }
    : {}),
  ...(filters?.gender ? { gender: filters.gender } : {}),
  ...(filters?.origin
    ? {
        origin: {
          [Op.iLike]: `%${filters.origin}%`,
        },
      }
    : {}),
});

const invalidateCharacterSearchCache = async (cache: CharacterCacheClient) => {
  for await (const matchedKeys of cache.scanIterator({
    MATCH: `${CHARACTER_SEARCH_CACHE_KEY_PREFIX}*`,
    COUNT: 100,
  })) {
    const keys = Array.isArray(matchedKeys) ? matchedKeys : [matchedKeys];

    for (const key of keys) {
      await cache.del(key);
    }
  }
};

export const createCharacterService = (
  models: DatabaseModels,
  cache: CharacterCacheClient,
) => ({
  listCharacters: async (filters?: CharacterFilters): Promise<Character[]> => {
    const normalizedFilters = normalizeFilters(filters);
    const cacheKey = buildCharacterSearchCacheKey(normalizedFilters);
    const cachedCharacters = await cache.get(cacheKey);

    if (cachedCharacters) {
      return JSON.parse(cachedCharacters) as Character[];
    }

    const characters = await models.Character.findAll({
      where: createCharacterWhere(normalizedFilters),
      order: [['id', 'ASC']],
    });

    const mappedCharacters = characters.map(mapCharacter);

    await cache.setEx(
      cacheKey,
      CHARACTER_SEARCH_CACHE_TTL_SECONDS,
      JSON.stringify(mappedCharacters),
    );

    return mappedCharacters;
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
    await invalidateCharacterSearchCache(cache);

    return mapCharacter(character);
  },
});
