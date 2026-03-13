import {
  GraphQLList,
  GraphQLNonNull,
  GraphQLObjectType,
  GraphQLSchema,
} from 'graphql';
import type { AppServices } from '../services/app-services.js';
import { characterType } from './types/character.js';
import { healthStatusType } from './types/healthStatus.js';

export const createAppSchema = (services: AppServices) =>
  new GraphQLSchema({
    query: new GraphQLObjectType({
      name: 'Query',
      fields: {
        health: {
          type: new GraphQLNonNull(healthStatusType),
          resolve: () => services.getHealthStatus(),
        },
        characters: {
          type: new GraphQLNonNull(
            new GraphQLList(new GraphQLNonNull(characterType)),
          ),
          resolve: () => services.listCharacters(),
        },
      },
    }),
  });
