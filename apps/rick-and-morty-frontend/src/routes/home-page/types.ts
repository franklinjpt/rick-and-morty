import type {
  Character,
  CharacterGender,
  CharacterStatus,
  HealthStatus,
  Note,
} from '@rick-and-morty/shared';

export type CharacterWithNotes = Character & {
  notes: Note[];
};

export type HomePageQueryData = {
  health: HealthStatus;
  characters: CharacterWithNotes[];
};

export type HomePageQueryVariables = {
  name: string | null;
  status: CharacterStatus | null;
  species: string | null;
  gender: CharacterGender | null;
  origin: string | null;
};

export const defaultHomePageQueryVariables: HomePageQueryVariables = {
  name: null,
  status: null,
  species: null,
  gender: null,
  origin: null,
};

export type ToggleCharacterFavoriteData = {
  toggleCharacterFavorite: Character;
};

export type ToggleCharacterFavoriteVariables = {
  characterId: number;
  isFavorite: boolean;
};

export type AddCharacterNoteData = {
  addCharacterNote: Note;
};

export type AddCharacterNoteVariables = {
  characterId: number;
  content: string;
};

export type SortOrder = 'asc' | 'desc';

export type CharacterFilter = 'all' | 'starred' | 'others';

export type CharacterStatusFilter = 'all' | CharacterStatus;

export type CharacterGenderFilter = 'all' | CharacterGender;

export type CharacterSections = {
  visibleStarredCharacters: CharacterWithNotes[];
  visibleRegularCharacters: CharacterWithNotes[];
  visibleCharacters: CharacterWithNotes[];
};
