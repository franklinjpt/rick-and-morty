import type { MigrationContext } from '../umzug.js';
import {
  characterSeedRecords,
  syncCharacterIdSequence,
} from '../seed-data/character-seed-records.js';

export const up = async ({
  context,
}: {
  context: MigrationContext;
}): Promise<void> => {
  await context.bulkInsert('characters', characterSeedRecords);
  await syncCharacterIdSequence(context);
};

export const down = async ({
  context,
}: {
  context: MigrationContext;
}): Promise<void> => {
  await context.bulkDelete('characters', {
    id: characterSeedRecords.map((record) => record.id),
  });
};
