import { graphql } from 'graphql';
import { describe, expect, it, vi } from 'vitest';
import type { AppServices } from '../services/app-services.js';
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
      listCharacterNotes: async () => {
        throw new Error('listCharacterNotes should not be called');
      },
      toggleCharacterFavorite: async () => {
        throw new Error('toggleCharacterFavorite should not be called');
      },
      addCharacterNote: async () => {
        throw new Error('addCharacterNote should not be called');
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
    const listCharacters: AppServices['listCharacters'] = async () => [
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
    ];
    const schema = createAppSchema({
      getHealthStatus: async () => ({
        status: 'ok',
        timestamp: '2026-03-13T00:00:00.000Z',
        uptimeSeconds: 5,
        database: 'connected',
        cache: 'connected',
      }),
      listCharacters,
      listCharacterNotes: async () => [],
      toggleCharacterFavorite: async () => {
        throw new Error('toggleCharacterFavorite should not be called');
      },
      addCharacterNote: async () => {
        throw new Error('addCharacterNote should not be called');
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

  it('passes character filters into the service layer', async () => {
    const listCharacters = vi.fn().mockResolvedValue([]);
    const schema = createAppSchema({
      getHealthStatus: async () => ({
        status: 'ok',
        timestamp: '2026-03-13T00:00:00.000Z',
        uptimeSeconds: 5,
        database: 'connected',
        cache: 'connected',
      }),
      listCharacters,
      listCharacterNotes: async () => [],
      toggleCharacterFavorite: async () => {
        throw new Error('toggleCharacterFavorite should not be called');
      },
      addCharacterNote: async () => {
        throw new Error('addCharacterNote should not be called');
      },
    });

    const result = await graphql({
      schema,
      source: `
        query CharacterFilters(
          $name: String
          $status: CharacterStatusFilter
          $species: String
          $gender: CharacterGenderFilter
          $origin: String
        ) {
          characters(
            name: $name
            status: $status
            species: $species
            gender: $gender
            origin: $origin
          ) {
            id
          }
        }
      `,
      variableValues: {
        name: 'rick',
        status: 'Alive',
        species: 'Human',
        gender: 'Male',
        origin: 'Earth',
      },
    });

    expect(result.errors).toBeUndefined();
    expect(listCharacters).toHaveBeenCalledWith({
      name: 'rick',
      status: 'Alive',
      species: 'Human',
      gender: 'Male',
      origin: 'Earth',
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
      listCharacterNotes: async () => {
        throw new Error('listCharacterNotes should not be called');
      },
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
      addCharacterNote: async () => {
        throw new Error('addCharacterNote should not be called');
      },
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

  it('returns notes for each character through the notes field', async () => {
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
      listCharacterNotes: async (characterId) => [
        {
          id: 10,
          characterId,
          content: 'Portal gun needs maintenance.',
          createdAt: '2026-03-13T00:00:00.000Z',
          updatedAt: '2026-03-13T00:00:00.000Z',
        },
      ],
      toggleCharacterFavorite: async () => {
        throw new Error('toggleCharacterFavorite should not be called');
      },
      addCharacterNote: async () => {
        throw new Error('addCharacterNote should not be called');
      },
    });

    const result = await graphql({
      schema,
      source: `
        query {
          characters {
            id
            notes {
              id
              characterId
              content
            }
          }
        }
      `,
    });

    expect(result.errors).toBeUndefined();
    expect(result.data).toEqual({
      characters: [
        {
          id: 1,
          notes: [
            {
              id: 10,
              characterId: 1,
              content: 'Portal gun needs maintenance.',
            },
          ],
        },
      ],
    });
  });

  it('returns notes for a character through the characterNotes query', async () => {
    const schema = createAppSchema({
      getHealthStatus: async () => ({
        status: 'ok',
        timestamp: '2026-03-13T00:00:00.000Z',
        uptimeSeconds: 5,
        database: 'connected',
        cache: 'connected',
      }),
      listCharacters: async () => {
        throw new Error('listCharacters should not be called');
      },
      listCharacterNotes: async (characterId) => [
        {
          id: 10,
          characterId,
          content: 'Portal gun needs maintenance.',
          createdAt: '2026-03-13T00:00:00.000Z',
          updatedAt: '2026-03-13T00:00:00.000Z',
        },
      ],
      toggleCharacterFavorite: async () => {
        throw new Error('toggleCharacterFavorite should not be called');
      },
      addCharacterNote: async () => {
        throw new Error('addCharacterNote should not be called');
      },
    });

    const result = await graphql({
      schema,
      source: `
        query {
          characterNotes(characterId: 1) {
            id
            characterId
            content
          }
        }
      `,
    });

    expect(result.errors).toBeUndefined();
    expect(result.data).toEqual({
      characterNotes: [
        {
          id: 10,
          characterId: 1,
          content: 'Portal gun needs maintenance.',
        },
      ],
    });
  });

  it('creates a character note through the mutation', async () => {
    const schema = createAppSchema({
      getHealthStatus: async () => ({
        status: 'ok',
        timestamp: '2026-03-13T00:00:00.000Z',
        uptimeSeconds: 5,
        database: 'connected',
        cache: 'connected',
      }),
      listCharacters: async () => [],
      listCharacterNotes: async () => [],
      toggleCharacterFavorite: async () => {
        throw new Error('toggleCharacterFavorite should not be called');
      },
      addCharacterNote: async (characterId, content) => ({
        id: 10,
        characterId,
        content,
        createdAt: '2026-03-13T00:00:00.000Z',
        updatedAt: '2026-03-13T00:00:00.000Z',
      }),
    });

    const result = await graphql({
      schema,
      source: `
        mutation {
          addCharacterNote(characterId: 1, content: "Wubba lubba dub dub") {
            id
            characterId
            content
          }
        }
      `,
    });

    expect(result.errors).toBeUndefined();
    expect(result.data).toEqual({
      addCharacterNote: {
        id: 10,
        characterId: 1,
        content: 'Wubba lubba dub dub',
      },
    });
  });
});
