import { useQuery } from '@apollo/client/react';
import { useLocation, useNavigate, useParams } from 'react-router';
import { HOME_PAGE_QUERY } from '../../graphql/homePageQuery';
import { CHARACTER_NOTES_QUERY } from '../../graphql/characterNotesQuery';
import { useCharacterFilters } from '../home-page/useCharacterFilters';
import { useCharacterMutations } from '../home-page/useCharacterMutations';
import type {
  CharacterRouteState,
  CharacterNotesQueryData,
  CharacterNotesQueryVariables,
  HomePageQueryData,
  HomePageQueryVariables,
} from '../../lib/home-page/types';

export const useCharacterDetailData = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const routeState = location.state as CharacterRouteState | null;
  const { characterId } = useParams();
  const filters = useCharacterFilters({
    initialStarredSortOrder: routeState?.starredSortOrder,
    initialRegularSortOrder: routeState?.regularSortOrder,
  });

  const parsedCharacterId = Number(characterId);
  const hasValidCharacterId = Number.isInteger(parsedCharacterId);

  const { data, previousData, error, loading } = useQuery<
    HomePageQueryData,
    HomePageQueryVariables
  >(HOME_PAGE_QUERY, {
    skip: !hasValidCharacterId,
    variables: filters.queryVariables,
  });
  const queryData = data ?? previousData;

  const {
    visibleStarredCharacters,
    visibleRegularCharacters,
    visibleCharacters,
  } = queryData
    ? filters.buildCharacterSections(queryData.characters)
    : {
        visibleStarredCharacters: [],
        visibleRegularCharacters: [],
        visibleCharacters: [],
      };

  const selectedCharacter =
    hasValidCharacterId && queryData
      ? (visibleCharacters.find(
          (character) => character.id === parsedCharacterId,
        ) ?? null)
      : null;

  const { data: notesData } = useQuery<
    CharacterNotesQueryData,
    CharacterNotesQueryVariables
  >(CHARACTER_NOTES_QUERY, {
    variables: { characterId: parsedCharacterId },
    skip: !selectedCharacter,
  });

  const { addNote, isAddingNote, toggleFavorite } = useCharacterMutations(
    filters.queryVariables,
  );

  const notes = notesData?.characterNotes ?? [];

  return {
    navigate,
    location,
    routeState,
    filters,
    hasValidCharacterId,
    loading,
    error,
    queryData,
    selectedCharacter,
    notes,
    visibleStarredCharacters,
    visibleRegularCharacters,
    visibleCharacters,
    addNote,
    isAddingNote,
    toggleFavorite,
  };
};
