import { DataTypes, Model, Sequelize } from 'sequelize';
import type { CharacterStatus } from '@rick-and-morty/shared';
import type {
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
} from 'sequelize';

export class CharacterModel extends Model<
  InferAttributes<CharacterModel>,
  InferCreationAttributes<CharacterModel>
> {
  declare id: CreationOptional<number>;
  declare name: string;
  declare species: string;
  declare status: CharacterStatus;
  declare origin: string;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;
}

export const initCharacterModel = (sequelize: Sequelize) => {
  CharacterModel.init(
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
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
    },
    {
      sequelize,
      tableName: 'characters',
      modelName: 'Character',
      underscored: false,
    },
  );

  return CharacterModel;
};
