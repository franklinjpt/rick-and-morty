import { DataTypes } from 'sequelize';
import type { MigrationContext } from '../umzug.js';

export const up = async ({
  context,
}: {
  context: MigrationContext;
}): Promise<void> => {
  await context.createTable('characters', {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
      allowNull: false,
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    species: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM('Alive', 'Dead', 'Unknown'),
      allowNull: false,
    },
    origin: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
    },
  });
};

export const down = async ({
  context,
}: {
  context: MigrationContext;
}): Promise<void> => {
  await context.dropTable('characters');
};
