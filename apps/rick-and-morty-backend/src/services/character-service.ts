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

const TEXT_FILTER_FIELDS = ['name', 'species', 'origin'] as const;
const EXACT_FILTER_FIELDS = ['status', 'gender'] as const;

const normalizeFilters = (filters?: CharacterFilters): CharacterFilters => {
  if (!filters) return {};

  const result: CharacterFilters = {};

  for (const field of TEXT_FILTER_FIELDS) {
    const trimmed = filters[field]?.trim();
    if (trimmed) result[field] = trimmed;
  }

  if (filters.status) result.status = filters.status;
  if (filters.gender) result.gender = filters.gender;

  return result;
};

const buildCharacterSearchCacheKey = (filters?: CharacterFilters) => {
  const key: Record<string, string> = {};

  for (const field of TEXT_FILTER_FIELDS) {
    key[field] = filters?.[field]?.toLowerCase() ?? '';
  }

  for (const field of EXACT_FILTER_FIELDS) {
    key[field] = filters?.[field] ?? '';
  }

  return `${CHARACTER_SEARCH_CACHE_KEY_PREFIX}${JSON.stringify(key)}`;
};

const createCharacterWhere = (filters?: CharacterFilters) => {
  if (!filters) return {};

  const where: Record<string, unknown> = {};

  for (const field of TEXT_FILTER_FIELDS) {
    if (filters[field]) {
      where[field] = { [Op.iLike]: `%${filters[field]}%` };
    }
  }

  for (const field of EXACT_FILTER_FIELDS) {
    if (filters[field]) where[field] = filters[field];
  }

  return where;
};

const invalidateCharacterSearchCache = async (cache: CharacterCacheClient) => {
  for await (const matchedKeys of cache.scanIterator({
    MATCH: `${CHARACTER_SEARCH_CACHE_KEY_PREFIX}*`,
    COUNT: 100,
  })) {
    const keys = Array.isArray(matchedKeys) ? matchedKeys : [matchedKeys];
    await Promise.all(keys.map((key) => cache.del(key)));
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
