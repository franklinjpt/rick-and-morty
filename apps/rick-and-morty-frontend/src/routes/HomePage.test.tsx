import { MockedProvider } from '@apollo/client/testing/react';
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import type { ComponentProps } from 'react';
import type { Character, HealthStatus } from '@rick-and-morty/shared';
import { HOME_PAGE_QUERY } from '../graphql/homePageQuery';
import { TOGGLE_CHARACTER_FAVORITE_MUTATION } from '../graphql/toggleCharacterFavoriteMutation';
import { HomePage } from './HomePage';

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

const createHomePageQueryMock = () => ({
  request: {
    query: HOME_PAGE_QUERY,
  },
  result: {
    data: {
      health,
      characters,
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

const renderHomePage = (
  mocks: ComponentProps<typeof MockedProvider>['mocks'],
) => {
  render(
    <MockedProvider mocks={mocks}>
      <HomePage />
    </MockedProvider>,
  );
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
  it('renders both sections sorted by name ascending by default', async () => {
    renderHomePage([createHomePageQueryMock()]);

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
    renderHomePage([createHomePageQueryMock()]);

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

  it('moves a character into the starred section using the active starred sort order', async () => {
    renderHomePage([createHomePageQueryMock(), createToggleFavoriteMock()]);

    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();

    fireEvent.click(
      within(getSection('STARRED CHARACTERS')).getByRole('button', {
        name: 'Sort STARRED CHARACTERS Z-A',
      }),
    );

    fireEvent.click(
      screen.getByRole('button', { name: /Rick Sanchez Human/i }),
    );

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
});
