import { gql } from '@apollo/client';

export const CHARACTER_NOTES_QUERY = gql`
  query CharacterNotesQuery($characterId: Int!) {
    characterNotes(characterId: $characterId) {
      id
      characterId
      content
      createdAt
      updatedAt
    }
  }
`;
