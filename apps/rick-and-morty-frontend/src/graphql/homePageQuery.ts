import { gql } from '@apollo/client';

export const HOME_PAGE_QUERY = gql`
  query HomePageQuery {
    health {
      status
      timestamp
      uptimeSeconds
      database
      cache
    }
    characters {
      id
      name
      species
      status
      gender
      origin
      image
      isFavorite
      notes {
        id
        characterId
        content
        createdAt
        updatedAt
      }
    }
  }
`;
