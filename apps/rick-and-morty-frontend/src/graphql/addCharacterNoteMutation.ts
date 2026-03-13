import { gql } from '@apollo/client';

export const ADD_CHARACTER_NOTE_MUTATION = gql`
  mutation AddCharacterNoteMutation($characterId: Int!, $content: String!) {
    addCharacterNote(characterId: $characterId, content: $content) {
      id
      characterId
      content
      createdAt
      updatedAt
    }
  }
`;
