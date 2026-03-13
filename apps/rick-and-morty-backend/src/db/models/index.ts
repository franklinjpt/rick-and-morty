import { Sequelize } from 'sequelize';
import { CharacterModel, initCharacterModel } from './Character.js';

export type DatabaseModels = {
  Character: typeof CharacterModel;
};

export const registerModels = (sequelize: Sequelize): DatabaseModels => ({
  Character: initCharacterModel(sequelize),
});
