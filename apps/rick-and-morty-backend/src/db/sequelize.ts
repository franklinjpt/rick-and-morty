import { Sequelize } from 'sequelize';
import type { AppEnv } from '../config/env.js';

export const createSequelize = (env: AppEnv) =>
  new Sequelize(env.DATABASE_URL, {
    dialect: 'postgres',
    logging: env.NODE_ENV === 'development' ? console.log : false,
  });
