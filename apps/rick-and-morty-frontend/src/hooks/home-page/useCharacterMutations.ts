import { useMutation } from '@apollo/client/react';
import type { Character, Note } from '@rick-and-morty/shared';
import { ADD_CHARACTER_NOTE_MUTATION } from '../../graphql/addCharacterNoteMutation';
import { CHARACTER_NOTES_QUERY } from '../../graphql/characterNotesQuery';
import { HOME_PAGE_QUERY } from '../../graphql/homePageQuery';
import { TOGGLE_CHARACTER_FAVORITE_MUTATION } from '../../graphql/toggleCharacterFavoriteMutation';
import type {
  AddCharacterNoteData,
  AddCharacterNoteVariables,
  CharacterNotesQueryData,
  CharacterNotesQueryVariables,
  HomePageQueryData,
  HomePageQueryVariables,
  ToggleCharacterFavoriteData,
  ToggleCharacterFavoriteVariables,
} from '../../lib/home-page/types';

const updateCharacterList = (
  currentData: HomePageQueryData,
  updatedCharacter: Character,
): HomePageQueryData => ({
  ...currentData,
  characters: currentData.characters.map((character) =>
    character.id === updatedCharacter.id
      ? {
          ...character,
          ...updatedCharacter,
        }
      : character,
  ),
});

const updateCharacterNotes = (currentNotes: Note[], newNote: Note): Note[] => [
  newNote,
  ...currentNotes.filter(
    (note) =>
      note.id !== newNote.id &&
      !(newNote.id > 0 && note.id < 0 && note.content === newNote.content),
  ),
];

export const useCharacterMutations = (
  queryVariables: HomePageQueryVariables,
) => {
  const [toggleCharacterFavoriteMutation] = useMutation<
    ToggleCharacterFavoriteData,
    ToggleCharacterFavoriteVariables
  >(TOGGLE_CHARACTER_FAVORITE_MUTATION, {
    update: (cache, { data: mutationData }) => {
      if (!mutationData) {
        return;
      }

      const currentData = cache.readQuery<HomePageQueryData>({
        query: HOME_PAGE_QUERY,
        variables: queryVariables,
      });

      if (!currentData) {
        return;
      }

      cache.writeQuery<HomePageQueryData>({
        query: HOME_PAGE_QUERY,
        variables: queryVariables,
        data: updateCharacterList(
          currentData,
          mutationData.toggleCharacterFavorite,
        ),
      });
    },
  });
  const [addCharacterNoteMutation, { loading: isAddingNote }] = useMutation<
    AddCharacterNoteData,
    AddCharacterNoteVariables
  >(ADD_CHARACTER_NOTE_MUTATION, {
    update: (cache, { data: mutationData }) => {
      if (!mutationData) {
        return;
      }

      const newNote = mutationData.addCharacterNote;
      const notesVariables: CharacterNotesQueryVariables = {
        characterId: newNote.characterId,
      };

      const currentData = cache.readQuery<
        CharacterNotesQueryData,
        CharacterNotesQueryVariables
      >({
        query: CHARACTER_NOTES_QUERY,
        variables: notesVariables,
      });

      if (!currentData) {
        return;
      }

      cache.writeQuery<CharacterNotesQueryData, CharacterNotesQueryVariables>({
        query: CHARACTER_NOTES_QUERY,
        variables: notesVariables,
        data: {
          characterNotes: updateCharacterNotes(
            currentData.characterNotes,
            newNote,
          ),
        },
      });
    },
  });

  const toggleFavorite = (character: Character) => {
    void toggleCharacterFavoriteMutation({
      variables: {
        characterId: character.id,
        isFavorite: !character.isFavorite,
      },
      optimisticResponse: {
        toggleCharacterFavorite: {
          ...character,
          isFavorite: !character.isFavorite,
        },
      },
    });
  };

  const addNote = async (characterId: number, content: string) => {
    const optimisticTimestamp = new Date().toISOString();

    await addCharacterNoteMutation({
      variables: {
        characterId,
        content,
      },
      optimisticResponse: {
        addCharacterNote: {
          id: -Date.now(),
          characterId,
          content,
          createdAt: optimisticTimestamp,
          updatedAt: optimisticTimestamp,
        },
      },
    });
  };

  return {
    toggleFavorite,
    addNote,
    isAddingNote,
  };
};
