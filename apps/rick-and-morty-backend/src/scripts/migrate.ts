import { loadEnv } from '../config/env.js';
import { createSequelize } from '../db/sequelize.js';
import { createMigrator } from '../db/umzug.js';

const run = async () => {
  const env = loadEnv();
  const sequelize = createSequelize(env);

  try {
    await sequelize.authenticate();

    const migrator = createMigrator(sequelize);
    await migrator.up();
  } finally {
    await sequelize.close();
  }
};

void run().catch((error: unknown) => {
  console.error('Migration failed.', error);
  process.exit(1);
});
