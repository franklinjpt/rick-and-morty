import { MockedProvider } from '@apollo/client/testing/react';
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import { HOME_PAGE_QUERY } from '../graphql/homePageQuery';
import { TOGGLE_CHARACTER_FAVORITE_MUTATION } from '../graphql/toggleCharacterFavoriteMutation';
import { HomePage } from './HomePage';

const createMocks = () => [
  {
    request: {
      query: HOME_PAGE_QUERY,
    },
    result: {
      data: {
        health: {
          status: 'ok',
          timestamp: '2026-03-13T00:00:00.000Z',
          uptimeSeconds: 42,
          database: 'connected',
          cache: 'connected',
        },
        characters: [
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
        ],
      },
    },
  },
  {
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
          id: 1,
          name: 'Rick Sanchez',
          species: 'Human',
          status: 'Alive',
          gender: 'Male',
          origin: 'Earth (C-137)',
          image: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
          isFavorite: true,
        },
      },
    },
  },
];

describe('HomePage', () => {
  it('renders characters in starred and regular sections', async () => {
    render(
      <MockedProvider mocks={createMocks()}>
        <HomePage />
      </MockedProvider>,
    );

    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();
    expect(screen.getAllByText('Morty Smith').length).toBeGreaterThan(0);
    expect(screen.getByText('Rick and Morty list')).toBeInTheDocument();
    expect(screen.getByText('STARRED CHARACTERS(1)')).toBeInTheDocument();
    expect(screen.getByText('CHARACTERS(1)')).toBeInTheDocument();
  });

  it('moves a character into the starred section when the heart is clicked', async () => {
    render(
      <MockedProvider mocks={createMocks()}>
        <HomePage />
      </MockedProvider>,
    );

    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: /Rick Sanchez Human/i }),
    );

    fireEvent.click(
      within(screen.getByRole('main')).getByRole('button', {
        name: 'Add Rick Sanchez to favorites',
      }),
    );

    await waitFor(() => {
      expect(screen.getByText('STARRED CHARACTERS(2)')).toBeInTheDocument();
      expect(screen.getByText('CHARACTERS(0)')).toBeInTheDocument();
    });
  });
});
