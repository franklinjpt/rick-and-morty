import type {
  Character,
  CharacterGender,
  CharacterStatus,
  HealthStatus,
  Note,
} from '@rick-and-morty/shared';

export type HomePageQueryData = {
  health: HealthStatus;
  characters: Character[];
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

export type CharacterNotesQueryData = {
  characterNotes: Note[];
};

export type CharacterNotesQueryVariables = {
  characterId: number;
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

export type CharacterRouteState = {
  starredSortOrder?: SortOrder;
  regularSortOrder?: SortOrder;
};

export type CharacterFilter = 'all' | 'starred' | 'others';

export type CharacterStatusFilter = 'all' | CharacterStatus;

export type CharacterGenderFilter = 'all' | CharacterGender;

export type CharacterSections = {
  visibleStarredCharacters: Character[];
  visibleRegularCharacters: Character[];
  visibleCharacters: Character[];
};
