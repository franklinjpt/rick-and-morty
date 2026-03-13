import {
  ApolloClient,
  ApolloLink,
  InMemoryCache,
  Observable,
} from '@apollo/client';
import { ApolloProvider } from '@apollo/client/react';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import type { Character } from '@rick-and-morty/shared';
import { describe, expect, it } from 'vitest';
import { CHARACTER_NOTES_QUERY } from '../../graphql/characterNotesQuery';
import { HOME_PAGE_QUERY } from '../../graphql/homePageQuery';
import { useCharacterMutations } from './useCharacterMutations';
import type {
  CharacterNotesQueryData,
  CharacterNotesQueryVariables,
  HomePageQueryData,
  HomePageQueryVariables,
} from '../../lib/home-page/types';

const defaultVariables: HomePageQueryVariables = {
  name: null,
  status: null,
  species: null,
  gender: null,
  origin: null,
};

const initialCharacters: Character[] = [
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

const initialQueryData: HomePageQueryData = {
  health: {
    status: 'ok',
    timestamp: '2026-03-13T00:00:00.000Z',
    uptimeSeconds: 42,
    database: 'connected',
    cache: 'connected',
  },
  characters: initialCharacters,
};

const createClient = (options?: {
  resolveAddNote?: () => Promise<{
    id: number;
    characterId: number;
    content: string;
    createdAt: string;
    updatedAt: string;
  }>;
}) => {
  const cache = new InMemoryCache();

  cache.writeQuery<HomePageQueryData, HomePageQueryVariables>({
    query: HOME_PAGE_QUERY,
    variables: defaultVariables,
    data: initialQueryData,
  });

  // Seed the notes cache for character 1
  cache.writeQuery<CharacterNotesQueryData, CharacterNotesQueryVariables>({
    query: CHARACTER_NOTES_QUERY,
    variables: { characterId: 1 },
    data: { characterNotes: [] },
  });

  const link = new ApolloLink((operation) => {
    if (operation.operationName === 'ToggleCharacterFavoriteMutation') {
      return new Observable((observer) => {
        observer.next({
          data: {
            toggleCharacterFavorite: {
              ...initialCharacters[0],
              isFavorite: true,
            },
          },
        });
        observer.complete();
      });
    }

    if (operation.operationName === 'AddCharacterNoteMutation') {
      return new Observable((observer) => {
        void (
          options?.resolveAddNote?.() ??
          Promise.resolve({
            id: 100,
            characterId: 1,
            content: 'Portal fluid running low',
            createdAt: '2026-03-13T00:00:00.000Z',
            updatedAt: '2026-03-13T00:00:00.000Z',
          })
        ).then((note) => {
          observer.next({
            data: {
              addCharacterNote: note,
            },
          });
          observer.complete();
        });
      });
    }

    return new Observable((observer) => {
      observer.error(
        new Error(`Unexpected operation: ${operation.operationName}`),
      );
    });
  });

  return {
    cache,
    client: new ApolloClient({
      cache,
      link,
    }),
  };
};

describe('useCharacterMutations', () => {
  it('updates the active query cache when toggling a favorite', async () => {
    const { cache, client } = createClient();
    const wrapper = ({ children }: { children: ReactNode }) => (
      <ApolloProvider client={client}>{children}</ApolloProvider>
    );
    const { result } = renderHook(
      () => useCharacterMutations(defaultVariables),
      { wrapper },
    );

    act(() => {
      result.current.toggleFavorite(initialCharacters[0]!);
    });

    await waitFor(() => {
      const cachedData = cache.readQuery<
        HomePageQueryData,
        HomePageQueryVariables
      >({
        query: HOME_PAGE_QUERY,
        variables: defaultVariables,
      });

      expect(cachedData?.characters[0]?.isFavorite).toBe(true);
    });
  });

  it('adds an optimistic note and replaces it with the server note', async () => {
    let resolveServerNote: (() => void) | null = null;

    const { cache, client } = createClient({
      resolveAddNote: () =>
        new Promise((resolve) => {
          resolveServerNote = () => {
            resolve({
              id: 100,
              characterId: 1,
              content: 'Portal fluid running low',
              createdAt: '2026-03-13T00:00:00.000Z',
              updatedAt: '2026-03-13T00:00:00.000Z',
            });
          };
        }),
    });
    const wrapper = ({ children }: { children: ReactNode }) => (
      <ApolloProvider client={client}>{children}</ApolloProvider>
    );
    const { result } = renderHook(
      () => useCharacterMutations(defaultVariables),
      { wrapper },
    );

    let addNotePromise: Promise<void>;

    await act(async () => {
      addNotePromise = result.current.addNote(1, 'Portal fluid running low');
    });

    await act(async () => {
      resolveServerNote?.();
      await addNotePromise!;
    });

    await waitFor(() => {
      const cachedNotes = cache.readQuery<
        CharacterNotesQueryData,
        CharacterNotesQueryVariables
      >({
        query: CHARACTER_NOTES_QUERY,
        variables: { characterId: 1 },
      });

      expect(cachedNotes?.characterNotes).toEqual([
        {
          id: 100,
          characterId: 1,
          content: 'Portal fluid running low',
          createdAt: '2026-03-13T00:00:00.000Z',
          updatedAt: '2026-03-13T00:00:00.000Z',
        },
      ]);
    });
  });
});
