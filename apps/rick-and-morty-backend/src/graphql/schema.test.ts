import { graphql } from 'graphql';
import { describe, expect, it } from 'vitest';
import { createAppSchema } from './schema.js';

describe('createAppSchema', () => {
  it('returns health data from the service layer', async () => {
    const schema = createAppSchema({
      getHealthStatus: async () => ({
        status: 'ok',
        timestamp: '2026-03-13T00:00:00.000Z',
        uptimeSeconds: 5,
        database: 'connected',
        cache: 'connected',
      }),
      listCharacters: async () => [],
      toggleCharacterFavorite: async () => {
        throw new Error('toggleCharacterFavorite should not be called');
      },
    });

    const result = await graphql({
      schema,
      source: `
        query {
          health {
            status
            database
            cache
          }
        }
      `,
    });

    expect(result.errors).toBeUndefined();
    expect(result.data).toEqual({
      health: {
        status: 'ok',
        database: 'connected',
        cache: 'connected',
      },
    });
  });

  it('returns characters from the service layer', async () => {
    const schema = createAppSchema({
      getHealthStatus: async () => ({
        status: 'ok',
        timestamp: '2026-03-13T00:00:00.000Z',
        uptimeSeconds: 5,
        database: 'connected',
        cache: 'connected',
      }),
      listCharacters: async () => [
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
      ],
      toggleCharacterFavorite: async () => {
        throw new Error('toggleCharacterFavorite should not be called');
      },
    });

    const result = await graphql({
      schema,
      source: `
        query {
          characters {
            id
            name
            status
            gender
            image
            isFavorite
          }
        }
      `,
    });

    expect(result.errors).toBeUndefined();
    expect(result.data).toEqual({
      characters: [
        {
          id: 1,
          name: 'Rick Sanchez',
          status: 'Alive',
          gender: 'Male',
          image: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
          isFavorite: false,
        },
      ],
    });
  });

  it('updates a character favorite flag through the mutation', async () => {
    const schema = createAppSchema({
      getHealthStatus: async () => ({
        status: 'ok',
        timestamp: '2026-03-13T00:00:00.000Z',
        uptimeSeconds: 5,
        database: 'connected',
        cache: 'connected',
      }),
      listCharacters: async () => [],
      toggleCharacterFavorite: async (characterId, isFavorite) => ({
        id: characterId,
        name: 'Rick Sanchez',
        species: 'Human',
        status: 'Alive',
        gender: 'Male',
        origin: 'Earth (C-137)',
        image: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
        isFavorite,
      }),
    });

    const result = await graphql({
      schema,
      source: `
        mutation {
          toggleCharacterFavorite(characterId: 1, isFavorite: true) {
            id
            isFavorite
          }
        }
      `,
    });

    expect(result.errors).toBeUndefined();
    expect(result.data).toEqual({
      toggleCharacterFavorite: {
        id: 1,
        isFavorite: true,
      },
    });
  });
});
