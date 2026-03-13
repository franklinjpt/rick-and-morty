import { gql } from '@apollo/client';

export const TOGGLE_CHARACTER_FAVORITE_MUTATION = gql`
  mutation ToggleCharacterFavoriteMutation(
    $characterId: Int!
    $isFavorite: Boolean!
  ) {
    toggleCharacterFavorite(
      characterId: $characterId
      isFavorite: $isFavorite
    ) {
      id
      name
      species
      status
      gender
      origin
      image
      isFavorite
    }
  }
`;
