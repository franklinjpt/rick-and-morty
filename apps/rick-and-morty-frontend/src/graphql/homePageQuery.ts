import { gql } from '@apollo/client';

export const HOME_PAGE_QUERY = gql`
  query HomePageQuery(
    $name: String
    $status: CharacterStatusFilter
    $species: String
    $gender: CharacterGenderFilter
    $origin: String
  ) {
    health {
      status
      timestamp
      uptimeSeconds
      database
      cache
    }
    characters(
      name: $name
      status: $status
      species: $species
      gender: $gender
      origin: $origin
    ) {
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
