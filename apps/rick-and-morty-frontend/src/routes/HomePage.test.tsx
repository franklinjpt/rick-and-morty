import { MockedProvider } from '@apollo/client/testing/react';
import { render, screen } from '@testing-library/react';
import { HOME_PAGE_QUERY } from '../graphql/homePageQuery';
import { HomePage } from './HomePage';

const mocks = [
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
          },
        ],
      },
    },
  },
];

describe('HomePage', () => {
  it('renders the backend data from GraphQL', async () => {
    render(
      <MockedProvider mocks={mocks}>
        <HomePage />
      </MockedProvider>,
    );

    expect(await screen.findByText('Platform status')).toBeInTheDocument();
    expect(screen.getByText('Rick Sanchez')).toBeInTheDocument();
    expect(screen.getAllByText('connected')).toHaveLength(2);
  });
});
