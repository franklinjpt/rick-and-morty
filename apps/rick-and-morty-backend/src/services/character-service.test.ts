import { Op } from 'sequelize';
import { describe, expect, it, vi } from 'vitest';
import type { DatabaseModels } from '../db/models/index.js';
import { createCharacterService } from './character-service.js';

const createCache = (
  overrides?: Partial<ReturnType<typeof createCacheBase>>,
) => ({
  ...createCacheBase(),
  ...overrides,
});

const createCacheBase = () => ({
  get: vi.fn().mockResolvedValue(null),
  setEx: vi.fn().mockResolvedValue('OK'),
  scanIterator: vi.fn().mockImplementation(async function* () {}),
  del: vi.fn().mockResolvedValue(1),
});

describe('createCharacterService', () => {
  it('queries the database with the provided filters and caches the result', async () => {
    const findAll = vi.fn().mockResolvedValue([
      {
        id: 1,
        name: 'Rick Sanchez',
        species: 'Human',
        status: 'Alive',
        gender: 'Male',
        origin: 'Earth (C-137)',
        image: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
        isFavorite: false,
      },
    ]);
    const models = {
      Character: {
        findAll,
        findByPk: vi.fn(),
      },
    } as unknown as DatabaseModels;
    const cache = createCache();

    const service = createCharacterService(models, cache);

    await expect(
      service.listCharacters({
        name: '  rick  ',
        status: 'Alive',
        species: '  Human  ',
        gender: 'Male',
        origin: '  Earth  ',
      }),
    ).resolves.toEqual([
      {
        id: 1,
        name: 'Rick Sanchez',
        species: 'Human',
        status: 'Alive',
        gender: 'Male',
        origin: 'Earth (C-137)',
        image: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
        isFavorite: false,
      },
    ]);

    expect(cache.get).toHaveBeenCalledWith(
      'characters:search:{"name":"rick","status":"Alive","species":"human","gender":"Male","origin":"earth"}',
    );
    expect(findAll).toHaveBeenCalledWith({
      where: {
        name: {
          [Op.iLike]: '%rick%',
        },
        status: 'Alive',
        species: {
          [Op.iLike]: '%Human%',
        },
        gender: 'Male',
        origin: {
          [Op.iLike]: '%Earth%',
        },
      },
      order: [['id', 'ASC']],
    });
    expect(cache.setEx).toHaveBeenCalledWith(
      'characters:search:{"name":"rick","status":"Alive","species":"human","gender":"Male","origin":"earth"}',
      300,
      JSON.stringify([
        {
          id: 1,
          name: 'Rick Sanchez',
          species: 'Human',
          status: 'Alive',
          gender: 'Male',
          origin: 'Earth (C-137)',
          image: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
          isFavorite: false,
        },
      ]),
    );
  });

  it('returns cached search results without querying the database again', async () => {
    const findAll = vi.fn();
    const models = {
      Character: {
        findAll,
        findByPk: vi.fn(),
      },
    } as unknown as DatabaseModels;
    const cache = createCache({
      get: vi.fn().mockResolvedValue(
        JSON.stringify([
          {
            id: 1,
            name: 'Rick Sanchez',
            species: 'Human',
            status: 'Alive',
            gender: 'Male',
            origin: 'Earth (C-137)',
            image: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
            isFavorite: false,
          },
        ]),
      ),
    });

    const service = createCharacterService(models, cache);

    await expect(service.listCharacters({ name: 'Rick' })).resolves.toEqual([
      {
        id: 1,
        name: 'Rick Sanchez',
        species: 'Human',
        status: 'Alive',
        gender: 'Male',
        origin: 'Earth (C-137)',
        image: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
        isFavorite: false,
      },
    ]);

    expect(findAll).not.toHaveBeenCalled();
    expect(cache.setEx).not.toHaveBeenCalled();
  });

  it('invalidates cached searches when a favorite flag changes', async () => {
    const save = vi.fn().mockResolvedValue(undefined);
    const findByPk = vi.fn().mockResolvedValue({
      id: 1,
      name: 'Rick Sanchez',
      species: 'Human',
      status: 'Alive',
      gender: 'Male',
      origin: 'Earth (C-137)',
      image: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
      isFavorite: false,
      save,
    });
    const models = {
      Character: {
        findAll: vi.fn(),
        findByPk,
      },
    } as unknown as DatabaseModels;
    const cache = createCache({
      scanIterator: vi.fn().mockImplementation(async function* () {
        yield 'characters:search:one';
        yield 'characters:search:two';
      }),
    });

    const service = createCharacterService(models, cache);

    await expect(service.toggleCharacterFavorite(1, true)).resolves.toEqual({
      id: 1,
      name: 'Rick Sanchez',
      species: 'Human',
      status: 'Alive',
      gender: 'Male',
      origin: 'Earth (C-137)',
      image: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
      isFavorite: true,
    });

    expect(findByPk).toHaveBeenCalledWith(1);
    expect(save).toHaveBeenCalled();
    expect(cache.scanIterator).toHaveBeenCalledWith({
      MATCH: 'characters:search:*',
      COUNT: 100,
    });
    expect(cache.del).toHaveBeenCalledTimes(2);
    expect(cache.del).toHaveBeenNthCalledWith(1, 'characters:search:one');
    expect(cache.del).toHaveBeenNthCalledWith(2, 'characters:search:two');
  });
});
