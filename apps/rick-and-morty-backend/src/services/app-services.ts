import type { Character, HealthStatus, Note } from '@rick-and-morty/shared';

export type AppServices = {
  getHealthStatus: () => Promise<HealthStatus>;
  listCharacters: () => Promise<Character[]>;
  listCharacterNotes: (characterId: number) => Promise<Note[]>;
  toggleCharacterFavorite: (
    characterId: number,
    isFavorite: boolean,
  ) => Promise<Character>;
  addCharacterNote: (characterId: number, content: string) => Promise<Note>;
};
