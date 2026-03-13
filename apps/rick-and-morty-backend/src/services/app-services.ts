import type { Character, HealthStatus } from '@rick-and-morty/shared';

export type AppServices = {
  getHealthStatus: () => Promise<HealthStatus>;
  listCharacters: () => Promise<Character[]>;
};
