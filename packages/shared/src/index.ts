export type ServiceConnectionStatus = 'connected' | 'disconnected';

export type HealthStatus = {
  status: 'ok';
  timestamp: string;
  uptimeSeconds: number;
  database: ServiceConnectionStatus;
  cache: ServiceConnectionStatus;
};

export type CharacterStatus = 'Alive' | 'Dead' | 'Unknown';

export type Character = {
  id: number;
  name: string;
  species: string;
  status: CharacterStatus;
  origin: string;
};
