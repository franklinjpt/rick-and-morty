import type { Character, HealthStatus } from '@rick-and-morty/shared';

export type AppServices = {
  getHealthStatus: () => Promise<HealthStatus>;
  listCharacters: () => Promise<Character[]>;
  toggleCharacterFavorite: (
    characterId: number,
    isFavorite: boolean,
  ) => Promise<Character>;
};
