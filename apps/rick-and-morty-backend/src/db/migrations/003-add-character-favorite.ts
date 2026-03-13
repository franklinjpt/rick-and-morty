import { DataTypes } from 'sequelize';
import type { MigrationContext } from '../umzug.js';

export const up = async ({
  context,
}: {
  context: MigrationContext;
}): Promise<void> => {
  await context.addColumn('characters', 'isFavorite', {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  });
};

export const down = async ({
  context,
}: {
  context: MigrationContext;
}): Promise<void> => {
  await context.removeColumn('characters', 'isFavorite');
};
