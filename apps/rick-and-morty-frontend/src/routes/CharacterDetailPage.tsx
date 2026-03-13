import { ArrowLeft } from 'lucide-react';
import { useQuery } from '@apollo/client/react';
import { useNavigate, useParams } from 'react-router';
import { CharacterDetail } from '../components/CharacterDetail';
import { HOME_PAGE_QUERY } from '../graphql/homePageQuery';
import { useCharacterMutations } from './home-page/useCharacterMutations';
import type {
  HomePageQueryData,
  HomePageQueryVariables,
} from './home-page/types';
import { defaultHomePageQueryVariables } from './home-page/types';

const CharacterDetailPageState = ({
  title,
  message,
}: {
  title: string;
  message: string;
}) => {
  const navigate = useNavigate();

  return (
    <main className="min-h-screen bg-white">
      <div className="border-b border-gray-200 px-4 py-3">
        <button
          type="button"
          onClick={() => navigate('/')}
          aria-label="Back to character list"
          className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:border-gray-300 hover:bg-gray-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to character list
        </button>
      </div>
      <div className="flex min-h-[calc(100vh-73px)] items-center justify-center px-6">
        <div className="max-w-sm text-center">
          <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
          <p className="mt-2 text-sm text-gray-500">{message}</p>
        </div>
      </div>
    </main>
  );
};

export const CharacterDetailPage = () => {
  const navigate = useNavigate();
  const { characterId } = useParams();
  const parsedCharacterId = Number(characterId);
  const hasValidCharacterId = Number.isInteger(parsedCharacterId);
  const { data, previousData, error, loading } = useQuery<
    HomePageQueryData,
    HomePageQueryVariables
  >(HOME_PAGE_QUERY, {
    skip: !hasValidCharacterId,
    variables: defaultHomePageQueryVariables,
  });
  const queryData = data ?? previousData;
  const selectedCharacter = hasValidCharacterId
    ? (queryData?.characters.find(
        (character) => character.id === parsedCharacterId,
      ) ?? null)
    : null;
  const { addNote, isAddingNote, toggleFavorite } = useCharacterMutations(
    defaultHomePageQueryVariables,
  );

  if (!hasValidCharacterId) {
    return (
      <CharacterDetailPageState
        title="Character not found"
        message="We could not find that character. Return to the list and try another one."
      />
    );
  }

  if (loading && !queryData) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-white">
        <p className="text-lg text-gray-500">
          Loading character transmission...
        </p>
      </main>
    );
  }

  if (error && !queryData) {
    return (
      <CharacterDetailPageState
        title="Character details are unavailable"
        message={error.message}
      />
    );
  }

  if (!selectedCharacter) {
    return (
      <CharacterDetailPageState
        title="Character not found"
        message="We could not find that character. Return to the list and try another one."
      />
    );
  }

  return (
    <main className="min-h-screen bg-white">
      <div className="border-b border-gray-200 px-4 py-3">
        <button
          type="button"
          onClick={() => navigate('/')}
          aria-label="Back to character list"
          className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:border-gray-300 hover:bg-gray-50"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to character list
        </button>
      </div>
      <CharacterDetail
        character={selectedCharacter}
        notes={selectedCharacter.notes}
        onToggleFavorite={toggleFavorite}
        onAddNote={(content) => addNote(selectedCharacter, content)}
        isAddingNote={isAddingNote}
      />
    </main>
  );
};

export default CharacterDetailPage;
