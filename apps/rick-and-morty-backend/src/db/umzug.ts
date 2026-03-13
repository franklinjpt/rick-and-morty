import { QueryInterface, Sequelize } from 'sequelize';
import { SequelizeStorage, Umzug } from 'umzug';

export type MigrationContext = QueryInterface;

export const createMigrator = (sequelize: Sequelize) =>
  new Umzug<MigrationContext>({
    migrations: {
      glob: 'src/db/migrations/[0-9][0-9][0-9]-*.ts',
    },
    context: sequelize.getQueryInterface(),
    storage: new SequelizeStorage({
      sequelize,
    }),
    logger: console,
  });

export const createSeeder = (sequelize: Sequelize) =>
  new Umzug<MigrationContext>({
    migrations: {
      glob: 'src/db/seeders/[0-9][0-9][0-9]-*.ts',
    },
    context: sequelize.getQueryInterface(),
    storage: new SequelizeStorage({
      sequelize,
      modelName: 'seed_meta',
    }),
    logger: console,
  });
