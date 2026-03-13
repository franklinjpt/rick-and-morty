import { loadEnv } from '../config/env.js';
import { createSequelize } from '../db/sequelize.js';
import { createMigrator, createSeeder } from '../db/umzug.js';

const run = async () => {
  const env = loadEnv();
  const sequelize = createSequelize(env);

  try {
    await sequelize.authenticate();

    const migrator = createMigrator(sequelize);
    const seeder = createSeeder(sequelize);

    await migrator.up();
    await seeder.up();
  } finally {
    await sequelize.close();
  }
};

void run().catch((error: unknown) => {
  console.error('Seeding failed.', error);
  process.exit(1);
});
