import { DataTypes } from 'sequelize';
import type { MigrationContext } from '../umzug.js';

export const up = async ({
  context,
}: {
  context: MigrationContext;
}): Promise<void> => {
  await context.sequelize.query(`
    DO $$
    BEGIN
      IF EXISTS (
        SELECT 1
        FROM pg_type AS type
        JOIN pg_enum AS value ON type.oid = value.enumtypid
        WHERE type.typname = 'enum_characters_status'
          AND value.enumlabel = 'Unknown'
      ) THEN
        ALTER TYPE "enum_characters_status" RENAME VALUE 'Unknown' TO 'unknown';
      END IF;
    END $$;
  `);

  await context.addColumn('characters', 'gender', {
    type: DataTypes.ENUM('Female', 'Male', 'Genderless', 'unknown'),
    allowNull: false,
    defaultValue: 'unknown',
  });

  await context.addColumn('characters', 'image', {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: '',
  });
};

export const down = async ({
  context,
}: {
  context: MigrationContext;
}): Promise<void> => {
  await context.removeColumn('characters', 'image');
  await context.removeColumn('characters', 'gender');

  await context.sequelize.query(`
    DROP TYPE IF EXISTS "enum_characters_gender";

    DO $$
    BEGIN
      IF EXISTS (
        SELECT 1
        FROM pg_type AS type
        JOIN pg_enum AS value ON type.oid = value.enumtypid
        WHERE type.typname = 'enum_characters_status'
          AND value.enumlabel = 'unknown'
      ) THEN
        ALTER TYPE "enum_characters_status" RENAME VALUE 'unknown' TO 'Unknown';
      END IF;
    END $$;
  `);
};
