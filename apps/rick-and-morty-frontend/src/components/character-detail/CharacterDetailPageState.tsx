import type { CharacterRouteState } from '../../lib/home-page/types';
import { BackToListButton } from './BackToListButton';

type CharacterDetailPageStateProps = {
  title: string;
  message: string;
  showBackButton?: boolean;
  routeState?: CharacterRouteState | null;
};

export const CharacterDetailPageState = ({
  title,
  message,
  showBackButton = true,
  routeState,
}: CharacterDetailPageStateProps) => (
  <main className="min-h-screen bg-white">
    {showBackButton ? (
      <BackToListButton state={routeState ?? undefined} />
    ) : null}
    <div className="flex min-h-[calc(100vh-73px)] items-center justify-center px-6">
      <div className="max-w-sm text-center">
        <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
        <p className="mt-2 text-sm text-gray-500">{message}</p>
      </div>
    </div>
  </main>
);
