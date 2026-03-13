import { DataTypes, Model, Sequelize } from 'sequelize';
import type { CharacterGender, CharacterStatus } from '@rick-and-morty/shared';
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
  declare gender: CharacterGender;
  declare origin: string;
  declare image: string;
  declare isFavorite: CreationOptional<boolean>;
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
        type: DataTypes.ENUM('Alive', 'Dead', 'unknown'),
        allowNull: false,
      },
      gender: {
        type: DataTypes.ENUM('Female', 'Male', 'Genderless', 'unknown'),
        allowNull: false,
      },
      origin: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      image: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      isFavorite: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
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
