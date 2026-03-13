import { DataTypes } from 'sequelize';
import type { MigrationContext } from '../umzug.js';

export const up = async ({
  context,
}: {
  context: MigrationContext;
}): Promise<void> => {
  await context.createTable('notes', {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
      allowNull: false,
    },
    characterId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'characters',
        key: 'id',
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    },
    content: {
      type: DataTypes.TEXT,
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
  await context.dropTable('notes');
};
