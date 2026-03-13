export type ServiceConnectionStatus = 'connected' | 'disconnected';

export type HealthStatus = {
  status: 'ok';
  timestamp: string;
  uptimeSeconds: number;
  database: ServiceConnectionStatus;
  cache: ServiceConnectionStatus;
};

export type CharacterStatus = 'Alive' | 'Dead' | 'unknown';
export type CharacterGender = 'Female' | 'Male' | 'Genderless' | 'unknown';

export type CharacterFilters = {
  name?: string;
  status?: CharacterStatus;
  species?: string;
  gender?: CharacterGender;
  origin?: string;
};

export type Character = {
  id: number;
  name: string;
  species: string;
  status: CharacterStatus;
  gender: CharacterGender;
  origin: string;
  image: string;
  isFavorite: boolean;
};

export type Note = {
  id: number;
  characterId: number;
  content: string;
  createdAt: string;
  updatedAt: string;
};
