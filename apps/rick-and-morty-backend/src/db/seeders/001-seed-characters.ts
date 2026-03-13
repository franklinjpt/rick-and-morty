import type { MigrationContext } from '../umzug.js';

const now = new Date();

const records = [
  {
    name: 'Rick Sanchez',
    species: 'Human',
    status: 'Alive',
    origin: 'Earth (C-137)',
    createdAt: now,
    updatedAt: now,
  },
  {
    name: 'Morty Smith',
    species: 'Human',
    status: 'Alive',
    origin: 'Earth (C-137)',
    createdAt: now,
    updatedAt: now,
  },
  {
    name: 'Birdperson',
    species: 'Bird-Person',
    status: 'Unknown',
    origin: 'Bird World',
    createdAt: now,
    updatedAt: now,
  },
];

export const up = async ({
  context,
}: {
  context: MigrationContext;
}): Promise<void> => {
  await context.bulkInsert('characters', records);
};

export const down = async ({
  context,
}: {
  context: MigrationContext;
}): Promise<void> => {
  await context.bulkDelete('characters', {
    name: records.map((record) => record.name),
  });
};
