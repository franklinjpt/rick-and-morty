import { MockedProvider } from '@apollo/client/testing/react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { RouterProvider, createMemoryRouter } from 'react-router';
import type { ComponentProps } from 'react';
import type { Character, HealthStatus, Note } from '@rick-and-morty/shared';
import { ADD_CHARACTER_NOTE_MUTATION } from '../graphql/addCharacterNoteMutation';
import { HOME_PAGE_QUERY } from '../graphql/homePageQuery';
import { CharacterDetailPage } from './CharacterDetailPage';

type HomePageQueryVariables = {
  name: string | null;
  status: Character['status'] | null;
  species: string | null;
  gender: Character['gender'] | null;
  origin: string | null;
};

const defaultHomePageVariables: HomePageQueryVariables = {
  name: null,
  status: null,
  species: null,
  gender: null,
  origin: null,
};

const health: HealthStatus = {
  status: 'ok',
  timestamp: '2026-03-13T00:00:00.000Z',
  uptimeSeconds: 42,
  database: 'connected',
  cache: 'connected',
};

type CharacterWithNotes = Character & {
  notes: Note[];
};

const characters: CharacterWithNotes[] = [
  {
    id: 1,
    name: 'Rick Sanchez',
    species: 'Human',
    status: 'Alive',
    gender: 'Male',
    origin: 'Earth (C-137)',
    image: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
    isFavorite: false,
    notes: [],
  },
  {
    id: 2,
    name: 'Morty Smith',
    species: 'Human',
    status: 'Alive',
    gender: 'Male',
    origin: 'Earth (Replacement Dimension)',
    image: 'https://rickandmortyapi.com/api/character/avatar/2.jpeg',
    isFavorite: true,
    notes: [],
  },
];

const createHomePageQueryMock = (
  resultCharacters = characters,
  variables: HomePageQueryVariables = defaultHomePageVariables,
) => ({
  request: {
    query: HOME_PAGE_QUERY,
    variables,
  },
  result: {
    data: {
      health,
      characters: resultCharacters,
    },
  },
});

const createAddNoteMock = () => ({
  request: {
    query: ADD_CHARACTER_NOTE_MUTATION,
    variables: {
      characterId: 1,
      content: 'Portal fluid running low',
    },
  },
  result: {
    data: {
      addCharacterNote: {
        id: 100,
        characterId: 1,
        content: 'Portal fluid running low',
        createdAt: '2026-03-13T00:00:00.000Z',
        updatedAt: '2026-03-13T00:00:00.000Z',
      },
    },
  },
});

const renderCharacterDetailPage = (
  mocks: ComponentProps<typeof MockedProvider>['mocks'],
  initialEntries: string[],
) => {
  const router = createMemoryRouter(
    [
      {
        path: '/',
        element: <h1>Rick and Morty list</h1>,
      },
      {
        path: '/characters/:characterId',
        element: <CharacterDetailPage />,
      },
    ],
    {
      initialEntries,
    },
  );

  render(
    <MockedProvider mocks={mocks}>
      <RouterProvider router={router} />
    </MockedProvider>,
  );

  return router;
};

describe('CharacterDetailPage', () => {
  it('renders the selected character and returns to the list route', async () => {
    const router = renderCharacterDetailPage(
      [createHomePageQueryMock()],
      ['/characters/1'],
    );

    expect(
      await screen.findByRole('heading', { name: 'Rick Sanchez' }),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: 'Back to character list' }),
    );

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/');
    });

    expect(
      screen.getByRole('heading', { name: 'Rick and Morty list' }),
    ).toBeInTheDocument();
  });

  it('adds notes from the mobile detail page', async () => {
    renderCharacterDetailPage(
      [createHomePageQueryMock(), createAddNoteMock()],
      ['/characters/1'],
    );

    expect(
      await screen.findByRole('heading', { name: 'Rick Sanchez' }),
    ).toBeInTheDocument();

    fireEvent.change(
      screen.getByRole('textbox', { name: 'Add a note for Rick Sanchez' }),
      {
        target: {
          value: 'Portal fluid running low',
        },
      },
    );

    fireEvent.click(screen.getByRole('button', { name: 'Add note' }));

    await waitFor(() => {
      expect(screen.getByText('Portal fluid running low')).toBeInTheDocument();
    });
  });

  it('shows a not found state for unknown character ids', async () => {
    renderCharacterDetailPage([createHomePageQueryMock()], ['/characters/999']);

    expect(
      await screen.findByRole('heading', { name: 'Character not found' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Back to character list' }),
    ).toBeInTheDocument();
  });
});
