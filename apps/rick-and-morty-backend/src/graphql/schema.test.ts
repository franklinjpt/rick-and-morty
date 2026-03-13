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
        },
      ],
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
        },
      ],
    });
  });
});
