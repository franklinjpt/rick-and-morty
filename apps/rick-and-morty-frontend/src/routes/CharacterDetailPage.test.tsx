import { GraphQLError } from 'graphql';
import { MockedProvider } from '@apollo/client/testing/react';
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { RouterProvider, createMemoryRouter } from 'react-router';
import type { ComponentProps } from 'react';
import { vi } from 'vitest';
import type { Character, HealthStatus } from '@rick-and-morty/shared';
import { ADD_CHARACTER_NOTE_MUTATION } from '../graphql/addCharacterNoteMutation';
import { CHARACTER_NOTES_QUERY } from '../graphql/characterNotesQuery';
import { HOME_PAGE_QUERY } from '../graphql/homePageQuery';
import { CharacterDetailPage } from './CharacterDetailPage';
import { HomePage } from './HomePage';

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

const characters: Character[] = [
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
  {
    id: 2,
    name: 'Morty Smith',
    species: 'Human',
    status: 'Alive',
    gender: 'Male',
    origin: 'Earth (Replacement Dimension)',
    image: 'https://rickandmortyapi.com/api/character/avatar/2.jpeg',
    isFavorite: true,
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

const createCharacterNotesMock = (characterId: number) => ({
  request: {
    query: CHARACTER_NOTES_QUERY,
    variables: { characterId },
  },
  result: {
    data: {
      characterNotes: [],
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

const setMatchMediaMatches = (matches: boolean) => {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
};

const renderCharacterDetailPage = (
  mocks: ComponentProps<typeof MockedProvider>['mocks'],
  initialEntries: string[],
) => {
  const router = createMemoryRouter(
    [
      {
        path: '/',
        element: <HomePage />,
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
  beforeEach(() => {
    setMatchMediaMatches(true);
  });

  it('renders the selected character and returns to the list route', async () => {
    const router = renderCharacterDetailPage(
      [createHomePageQueryMock(), createCharacterNotesMock(1)],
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

    expect(screen.getByText('Rick and Morty list')).toBeInTheDocument();
  });

  it('adds notes from the mobile detail page', async () => {
    renderCharacterDetailPage(
      [
        createHomePageQueryMock(),
        createCharacterNotesMock(1),
        createAddNoteMock(),
      ],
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

  it('shows a return button for unknown character ids on desktop', async () => {
    setMatchMediaMatches(false);

    const router = renderCharacterDetailPage(
      [createHomePageQueryMock()],
      ['/characters/999'],
    );

    expect(
      await screen.findByRole('heading', { name: 'Character not found' }),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: 'Back to character list' }),
    );

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/');
    });
  });

  it('returns to the filtered list route from the mobile detail page', async () => {
    const router = renderCharacterDetailPage(
      [
        createHomePageQueryMock(characters, {
          name: 'Rick',
          status: 'Alive',
          species: 'Human',
          gender: 'Male',
          origin: 'Earth',
        }),
        createCharacterNotesMock(1),
        createHomePageQueryMock(characters, {
          name: 'Rick',
          status: 'Alive',
          species: 'Human',
          gender: 'Male',
          origin: 'Earth',
        }),
        createCharacterNotesMock(2),
      ],
      [
        '/characters/1?name=Rick&status=Alive&species=Human&gender=Male&origin=Earth',
      ],
    );

    expect(
      await screen.findByRole('heading', { name: 'Rick Sanchez' }),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: 'Back to character list' }),
    );

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/');
      expect(router.state.location.search).toBe(
        '?name=Rick&status=Alive&species=Human&gender=Male&origin=Earth',
      );
    });
  });

  it('shows a return button on the error state on desktop', async () => {
    setMatchMediaMatches(false);

    const router = renderCharacterDetailPage(
      [
        {
          request: {
            query: HOME_PAGE_QUERY,
            variables: defaultHomePageVariables,
          },
          result: {
            errors: [new GraphQLError('Backend is down')],
          },
        },
      ],
      ['/characters/1'],
    );

    expect(
      await screen.findByRole('heading', {
        name: 'Character details are unavailable',
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('button', { name: 'Back to character list' }),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: 'Back to character list' }),
    );

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/');
    });
  });

  it('renders the desktop split view with filters restored from the url', async () => {
    setMatchMediaMatches(false);

    renderCharacterDetailPage(
      [
        createHomePageQueryMock(characters, {
          name: 'Morty',
          status: 'Alive',
          species: 'Human',
          gender: 'Male',
          origin: 'Replacement',
        }),
        createCharacterNotesMock(2),
      ],
      [
        '/characters/2?name=Morty&status=Alive&species=Human&gender=Male&origin=Replacement',
      ],
    );

    expect(
      await screen.findByRole('heading', { name: 'Morty Smith' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Rick and Morty list')).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Search by name' })).toHaveValue(
      'Morty',
    );
    expect(
      screen.queryByRole('button', { name: 'Back to character list' }),
    ).not.toBeInTheDocument();
    expect(
      within(screen.getByRole('main')).getByRole('heading', {
        name: 'Morty Smith',
      }),
    ).toBeInTheDocument();
  });
});
