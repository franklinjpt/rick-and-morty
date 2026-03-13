import { ArrowLeft } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router';
import type { CharacterRouteState } from '../../lib/home-page/types';

type BackToListButtonProps = {
  state?: CharacterRouteState;
};

export const BackToListButton = ({ state }: BackToListButtonProps) => {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <div className="border-b border-gray-200 px-4 py-3">
      <button
        type="button"
        onClick={() =>
          navigate(
            {
              pathname: '/',
              search: location.search,
            },
            {
              state,
            },
          )
        }
        aria-label="Back to character list"
        className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-700 transition-colors hover:border-gray-300 hover:bg-gray-50"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to character list
      </button>
    </div>
  );
};
