import {
  GraphQLBoolean,
  GraphQLList,
  GraphQLInt,
  GraphQLNonNull,
  GraphQLObjectType,
  GraphQLSchema,
  GraphQLString,
} from 'graphql';
import type { AppServices } from '../services/app-services.js';
import { createCharacterType } from './types/character.js';
import { healthStatusType } from './types/healthStatus.js';
import { noteType } from './types/note.js';

export const createAppSchema = (services: AppServices) => {
  const characterType = createCharacterType(services);

  return new GraphQLSchema({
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
    mutation: new GraphQLObjectType({
      name: 'Mutation',
      fields: {
        toggleCharacterFavorite: {
          type: new GraphQLNonNull(characterType),
          args: {
            characterId: {
              type: new GraphQLNonNull(GraphQLInt),
            },
            isFavorite: {
              type: new GraphQLNonNull(GraphQLBoolean),
            },
          },
          resolve: (_source, args) =>
            services.toggleCharacterFavorite(args.characterId, args.isFavorite),
        },
        addCharacterNote: {
          type: new GraphQLNonNull(noteType),
          args: {
            characterId: {
              type: new GraphQLNonNull(GraphQLInt),
            },
            content: {
              type: new GraphQLNonNull(GraphQLString),
            },
          },
          resolve: (_source, args) =>
            services.addCharacterNote(args.characterId, args.content),
        },
      },
    }),
  });
};
