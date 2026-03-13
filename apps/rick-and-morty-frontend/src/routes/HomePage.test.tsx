import {
  ApolloClient,
  ApolloLink,
  InMemoryCache,
  Observable,
} from '@apollo/client';
import { MockedProvider } from '@apollo/client/testing/react';
import { ApolloProvider } from '@apollo/client/react';
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { RouterProvider, createMemoryRouter } from 'react-router';
import { vi } from 'vitest';
import type { ComponentProps } from 'react';
import type { Character, HealthStatus } from '@rick-and-morty/shared';
import { ADD_CHARACTER_NOTE_MUTATION } from '../graphql/addCharacterNoteMutation';
import { CHARACTER_NOTES_QUERY } from '../graphql/characterNotesQuery';
import { HOME_PAGE_QUERY } from '../graphql/homePageQuery';
import { TOGGLE_CHARACTER_FAVORITE_MUTATION } from '../graphql/toggleCharacterFavoriteMutation';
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
  {
    id: 3,
    name: 'Beth Smith',
    species: 'Human',
    status: 'Alive',
    gender: 'Female',
    origin: 'Earth (Replacement Dimension)',
    image: 'https://rickandmortyapi.com/api/character/avatar/4.jpeg',
    isFavorite: true,
  },
  {
    id: 4,
    name: 'Abradolf Lincler',
    species: 'Human',
    status: 'unknown',
    gender: 'Male',
    origin: 'Testicle Monster Dimension',
    image: 'https://rickandmortyapi.com/api/character/avatar/7.jpeg',
    isFavorite: false,
  },
];

const createHomePageQueryMock = (
  variables: HomePageQueryVariables = defaultHomePageVariables,
  resultCharacters = characters,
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

const createToggleFavoriteMock = () => ({
  request: {
    query: TOGGLE_CHARACTER_FAVORITE_MUTATION,
    variables: {
      characterId: 1,
      isFavorite: true,
    },
  },
  result: {
    data: {
      toggleCharacterFavorite: {
        ...characters[0],
        isFavorite: true,
      },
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

const renderApp = (
  mocks: ComponentProps<typeof MockedProvider>['mocks'],
  initialEntries: string[] = ['/'],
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

const getSection = (title: string) =>
  screen.getByRole('region', { name: title });

const getCharacterOrder = (title: string, expectedNames: string[]) =>
  within(getSection(title))
    .getAllByRole('button')
    .map((button) =>
      expectedNames.find((name) => button.textContent?.includes(name)),
    )
    .filter((name): name is string => Boolean(name));

describe('HomePage', () => {
  beforeEach(() => {
    setMatchMediaMatches(false);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders both sections sorted by name ascending by default', async () => {
    // First visible character (Beth, first starred A-Z) gets auto-selected, so we need its notes mock
    renderApp([createHomePageQueryMock(), createCharacterNotesMock(3)]);

    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();
    expect(screen.getByText('Rick and Morty list')).toBeInTheDocument();
    expect(screen.getByText('STARRED CHARACTERS(2)')).toBeInTheDocument();
    expect(screen.getByText('CHARACTERS(2)')).toBeInTheDocument();
    expect(
      getCharacterOrder('STARRED CHARACTERS', ['Beth Smith', 'Morty Smith']),
    ).toEqual(['Beth Smith', 'Morty Smith']);
    expect(
      getCharacterOrder('CHARACTERS', ['Abradolf Lincler', 'Rick Sanchez']),
    ).toEqual(['Abradolf Lincler', 'Rick Sanchez']);
  });

  it('sorts each section independently', async () => {
    renderApp([createHomePageQueryMock(), createCharacterNotesMock(3)]);

    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();

    fireEvent.click(
      within(getSection('STARRED CHARACTERS')).getByRole('button', {
        name: 'Sort STARRED CHARACTERS Z-A',
      }),
    );

    expect(
      getCharacterOrder('STARRED CHARACTERS', ['Beth Smith', 'Morty Smith']),
    ).toEqual(['Morty Smith', 'Beth Smith']);
    expect(
      getCharacterOrder('CHARACTERS', ['Abradolf Lincler', 'Rick Sanchez']),
    ).toEqual(['Abradolf Lincler', 'Rick Sanchez']);

    fireEvent.click(
      within(getSection('CHARACTERS')).getByRole('button', {
        name: 'Sort CHARACTERS Z-A',
      }),
    );

    expect(
      getCharacterOrder('STARRED CHARACTERS', ['Beth Smith', 'Morty Smith']),
    ).toEqual(['Morty Smith', 'Beth Smith']);
    expect(
      getCharacterOrder('CHARACTERS', ['Abradolf Lincler', 'Rick Sanchez']),
    ).toEqual(['Rick Sanchez', 'Abradolf Lincler']);
  });

  it('navigates to the character detail page on mobile', async () => {
    setMatchMediaMatches(true);

    const router = renderApp(
      [createHomePageQueryMock(), createHomePageQueryMock()],
      ['/'],
    );

    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: /Rick Sanchez Human/i }),
    );

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/characters/1');
    });

    expect(
      await screen.findByRole('button', {
        name: 'Back to character list',
      }),
    ).toBeInTheDocument();
  });

  it('keeps the desktop split view when selecting a character', async () => {
    const router = renderApp([
      createHomePageQueryMock(),
      createCharacterNotesMock(3),
      createCharacterNotesMock(1),
    ]);

    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: /Rick Sanchez Human/i }),
    );

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/characters/1');
    });

    expect(screen.getByText('Rick and Morty list')).toBeInTheDocument();
    expect(
      await screen.findByRole('heading', {
        name: 'Rick Sanchez',
      }),
    ).toBeInTheDocument();
  });

  it('moves a character into the starred section using the active starred sort order', async () => {
    renderApp([
      createHomePageQueryMock(),
      createCharacterNotesMock(3),
      createToggleFavoriteMock(),
      createCharacterNotesMock(1),
    ]);

    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();

    fireEvent.click(
      within(getSection('STARRED CHARACTERS')).getByRole('button', {
        name: 'Sort STARRED CHARACTERS Z-A',
      }),
    );

    fireEvent.click(
      screen.getByRole('button', { name: /Rick Sanchez Human/i }),
    );

    await waitFor(() => {
      expect(
        within(screen.getByRole('main')).getByRole('heading', {
          name: 'Rick Sanchez',
        }),
      ).toBeInTheDocument();
    });

    fireEvent.click(
      within(screen.getByRole('main')).getByRole('button', {
        name: 'Add Rick Sanchez to favorites',
      }),
    );

    await waitFor(() => {
      expect(screen.getByText('STARRED CHARACTERS(3)')).toBeInTheDocument();
      expect(screen.getByText('CHARACTERS(1)')).toBeInTheDocument();
      expect(
        getCharacterOrder('STARRED CHARACTERS', [
          'Beth Smith',
          'Morty Smith',
          'Rick Sanchez',
        ]),
      ).toEqual(['Rick Sanchez', 'Morty Smith', 'Beth Smith']);
    });
  });

  it('adds a note for the selected character and renders it in the detail panel', async () => {
    renderApp([
      createHomePageQueryMock(),
      createCharacterNotesMock(3),
      createCharacterNotesMock(1),
      createAddNoteMock(),
    ]);

    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: /Rick Sanchez Human/i }),
    );

    await waitFor(() => {
      expect(
        screen.getByRole('textbox', { name: 'Add a note for Rick Sanchez' }),
      ).toBeInTheDocument();
    });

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

    await waitFor(() => {
      expect(
        screen.getByRole('textbox', { name: 'Add a note for Rick Sanchez' }),
      ).toHaveValue('');
    });
  });

  it('requests filtered characters from the backend when search and filters change', async () => {
    renderApp([
      createHomePageQueryMock(),
      createCharacterNotesMock(3),
      createHomePageQueryMock(
        {
          name: null,
          status: 'Alive',
          species: 'Human',
          gender: 'Female',
          origin: 'Replacement',
        },
        [characters[2]!],
      ),
      createCharacterNotesMock(3),
      createHomePageQueryMock(
        {
          name: 'Beth',
          status: 'Alive',
          species: 'Human',
          gender: 'Female',
          origin: 'Replacement',
        },
        [characters[2]!],
      ),
      createCharacterNotesMock(3),
    ]);

    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Toggle filters' }));
    fireEvent.click(screen.getByRole('button', { name: 'Alive' }));
    fireEvent.click(screen.getByRole('button', { name: 'Female' }));
    fireEvent.click(screen.getByRole('button', { name: 'Human' }));
    fireEvent.change(screen.getByLabelText('Origin'), {
      target: {
        value: 'Replacement',
      },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Filter' }));

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: 'Beth Smith' }),
      ).toBeInTheDocument();
      expect(screen.queryByText('Rick Sanchez')).not.toBeInTheDocument();
      expect(screen.getByText('STARRED CHARACTERS(1)')).toBeInTheDocument();
      expect(screen.getByText('CHARACTERS(0)')).toBeInTheDocument();
      expect(screen.getByText('4 Filters')).toBeInTheDocument();
      expect(screen.getByText('1 Results')).toHaveClass('text-[#2563EB]');
    });

    fireEvent.change(screen.getByRole('textbox', { name: 'Search by name' }), {
      target: {
        value: 'Beth',
      },
    });

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: 'Beth Smith' }),
      ).toBeInTheDocument();
      expect(screen.queryByText('Rick Sanchez')).not.toBeInTheDocument();
      expect(screen.getByText('STARRED CHARACTERS(1)')).toBeInTheDocument();
      expect(screen.getByText('CHARACTERS(0)')).toBeInTheDocument();
      expect(screen.getByText('5 Filters')).toBeInTheDocument();
      expect(screen.getByText('1 Results')).toHaveClass('text-[#2563EB]');
    });
  });

  it('renders the filter trigger with a Pencil-style badge once filters are applied', async () => {
    renderApp([createHomePageQueryMock(), createCharacterNotesMock(3)]);

    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();

    const filterToggle = screen.getByRole('button', { name: 'Toggle filters' });

    expect(within(filterToggle).getByText('Filter')).toBeInTheDocument();
    expect(
      within(filterToggle).queryByText(/^\d+\sFilter/),
    ).not.toBeInTheDocument();

    fireEvent.click(filterToggle);
    fireEvent.click(screen.getByRole('button', { name: 'Alive' }));
    fireEvent.click(screen.getByRole('button', { name: 'Filter' }));

    expect(within(filterToggle).getByText('1 Filter')).toBeInTheDocument();
  });

  it('clears the applied panel filters and restores the default result set', async () => {
    renderApp([
      createHomePageQueryMock(),
      createCharacterNotesMock(3),
      createHomePageQueryMock(
        {
          name: null,
          status: 'Alive',
          species: 'Human',
          gender: 'Female',
          origin: 'Replacement',
        },
        [characters[2]!],
      ),
      createCharacterNotesMock(3),
      createHomePageQueryMock(),
      createCharacterNotesMock(3),
    ]);

    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Toggle filters' }));
    fireEvent.click(screen.getByRole('button', { name: 'Alive' }));
    fireEvent.click(screen.getByRole('button', { name: 'Female' }));
    fireEvent.click(screen.getByRole('button', { name: 'Human' }));
    fireEvent.change(screen.getByLabelText('Origin'), {
      target: {
        value: 'Replacement',
      },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Filter' }));

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: 'Beth Smith' }),
      ).toBeInTheDocument();
      expect(screen.queryByText('Rick Sanchez')).not.toBeInTheDocument();
      expect(screen.getByText('4 Filters')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Toggle filters' }));
    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));

    await waitFor(() => {
      expect(screen.getByText('Rick Sanchez')).toBeInTheDocument();
      expect(screen.getByText('Morty Smith')).toBeInTheDocument();
      expect(screen.queryByText('4 Filters')).not.toBeInTheDocument();
      expect(screen.queryByText('4 Results')).not.toBeInTheDocument();
    });
  });

  it('restores the search input and applied filters from the url on initial render', async () => {
    renderApp(
      [
        createHomePageQueryMock(
          {
            name: 'Beth',
            status: 'Alive',
            species: 'Human',
            gender: 'Female',
            origin: 'Replacement',
          },
          [characters[2]!],
        ),
        createCharacterNotesMock(3),
      ],
      [
        '/?name=Beth&status=Alive&species=Human&gender=Female&origin=Replacement',
      ],
    );

    expect(
      await screen.findByRole('heading', { name: 'Beth Smith' }),
    ).toBeInTheDocument();
    expect(screen.queryByText('Rick Sanchez')).not.toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Search by name' })).toHaveValue(
      'Beth',
    );
    expect(screen.getByText('5 Filters')).toBeInTheDocument();
    expect(screen.getByText('1 Results')).toBeInTheDocument();
  });

  it('keeps the search input focused and debounces backend searches while typing', async () => {
    const querySpy = vi.fn();

    const client = new ApolloClient({
      cache: new InMemoryCache(),
      link: new ApolloLink(
        (operation) =>
          new Observable((observer) => {
            querySpy(operation.variables as HomePageQueryVariables);

            observer.next({
              data: {
                ...(operation.operationName === 'CharacterNotesQuery'
                  ? { characterNotes: [] }
                  : {
                      health,
                      characters:
                        operation.variables.name === 'Beth'
                          ? [characters[2]!]
                          : characters,
                    }),
              },
            });
            observer.complete();
          }),
      ),
    });
    const router = createMemoryRouter(
      [
        {
          path: '/',
          element: <HomePage />,
        },
      ],
      {
        initialEntries: ['/'],
      },
    );

    render(
      <ApolloProvider client={client}>
        <RouterProvider router={router} />
      </ApolloProvider>,
    );

    const searchInput = await screen.findByRole('textbox', {
      name: 'Search by name',
    });

    vi.useFakeTimers();

    searchInput.focus();
    fireEvent.change(searchInput, {
      target: {
        value: 'Beth',
      },
    });

    expect(searchInput).toHaveFocus();
    expect(searchInput).toHaveValue('Beth');

    // Initial home page query + notes query for auto-selected character
    const callsBeforeDebounce = querySpy.mock.calls.length;

    await act(async () => {
      await vi.advanceTimersByTimeAsync(299);
    });

    expect(querySpy).toHaveBeenCalledTimes(callsBeforeDebounce);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(1);
    });

    // After debounce, a new home page query fires
    expect(querySpy.mock.calls.length).toBeGreaterThan(callsBeforeDebounce);

    vi.useRealTimers();

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: 'Beth Smith' }),
      ).toBeInTheDocument();
    });

    expect(searchInput).toHaveFocus();
    expect(searchInput).toHaveValue('Beth');
  });
});
