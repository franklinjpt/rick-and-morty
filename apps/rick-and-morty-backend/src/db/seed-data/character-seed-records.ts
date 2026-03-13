import type { CharacterGender, CharacterStatus } from '@rick-and-morty/shared';
import type { MigrationContext } from '../umzug.js';

const now = new Date();

type CharacterSeedRecord = {
  id: number;
  name: string;
  species: string;
  status: CharacterStatus;
  gender: CharacterGender;
  origin: string;
  image: string;
  createdAt: Date;
  updatedAt: Date;
};

export const characterSeedRecords: CharacterSeedRecord[] = [
  {
    id: 1,
    name: 'Rick Sanchez',
    species: 'Human',
    status: 'Alive',
    gender: 'Male',
    origin: 'Earth (C-137)',
    image: 'https://rickandmortyapi.com/api/character/avatar/1.jpeg',
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 2,
    name: 'Morty Smith',
    species: 'Human',
    status: 'Alive',
    gender: 'Male',
    origin: 'unknown',
    image: 'https://rickandmortyapi.com/api/character/avatar/2.jpeg',
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 3,
    name: 'Summer Smith',
    species: 'Human',
    status: 'Alive',
    gender: 'Female',
    origin: 'Earth (Replacement Dimension)',
    image: 'https://rickandmortyapi.com/api/character/avatar/3.jpeg',
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 4,
    name: 'Beth Smith',
    species: 'Human',
    status: 'Alive',
    gender: 'Female',
    origin: 'Earth (Replacement Dimension)',
    image: 'https://rickandmortyapi.com/api/character/avatar/4.jpeg',
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 5,
    name: 'Jerry Smith',
    species: 'Human',
    status: 'Alive',
    gender: 'Male',
    origin: 'Earth (Replacement Dimension)',
    image: 'https://rickandmortyapi.com/api/character/avatar/5.jpeg',
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 6,
    name: 'Abadango Cluster Princess',
    species: 'Alien',
    status: 'Alive',
    gender: 'Female',
    origin: 'Abadango',
    image: 'https://rickandmortyapi.com/api/character/avatar/6.jpeg',
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 7,
    name: 'Abradolf Lincler',
    species: 'Human',
    status: 'unknown',
    gender: 'Male',
    origin: 'Earth (Replacement Dimension)',
    image: 'https://rickandmortyapi.com/api/character/avatar/7.jpeg',
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 8,
    name: 'Adjudicator Rick',
    species: 'Human',
    status: 'Dead',
    gender: 'Male',
    origin: 'unknown',
    image: 'https://rickandmortyapi.com/api/character/avatar/8.jpeg',
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 9,
    name: 'Agency Director',
    species: 'Human',
    status: 'Dead',
    gender: 'Male',
    origin: 'Earth (Replacement Dimension)',
    image: 'https://rickandmortyapi.com/api/character/avatar/9.jpeg',
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 10,
    name: 'Alan Rails',
    species: 'Human',
    status: 'Dead',
    gender: 'Male',
    origin: 'unknown',
    image: 'https://rickandmortyapi.com/api/character/avatar/10.jpeg',
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 11,
    name: 'Albert Einstein',
    species: 'Human',
    status: 'Dead',
    gender: 'Male',
    origin: 'Earth (C-137)',
    image: 'https://rickandmortyapi.com/api/character/avatar/11.jpeg',
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 12,
    name: 'Alexander',
    species: 'Human',
    status: 'Dead',
    gender: 'Male',
    origin: 'Earth (C-137)',
    image: 'https://rickandmortyapi.com/api/character/avatar/12.jpeg',
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 13,
    name: 'Alien Googah',
    species: 'Alien',
    status: 'unknown',
    gender: 'unknown',
    origin: 'unknown',
    image: 'https://rickandmortyapi.com/api/character/avatar/13.jpeg',
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 14,
    name: 'Alien Morty',
    species: 'Alien',
    status: 'unknown',
    gender: 'Male',
    origin: 'unknown',
    image: 'https://rickandmortyapi.com/api/character/avatar/14.jpeg',
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 15,
    name: 'Alien Rick',
    species: 'Alien',
    status: 'unknown',
    gender: 'Male',
    origin: 'unknown',
    image: 'https://rickandmortyapi.com/api/character/avatar/15.jpeg',
    createdAt: now,
    updatedAt: now,
  },
];

export const syncCharacterIdSequence = async (
  context: MigrationContext,
): Promise<void> => {
  await context.sequelize.query(`
    SELECT setval(
      pg_get_serial_sequence('"characters"', 'id'),
      COALESCE((SELECT MAX("id") FROM "characters"), 1)
    );
  `);
};
