import {
  GraphQLBoolean,
  GraphQLEnumType,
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

const characterStatusFilterType = new GraphQLEnumType({
  name: 'CharacterStatusFilter',
  values: {
    Alive: { value: 'Alive' },
    Dead: { value: 'Dead' },
    unknown: { value: 'unknown' },
  },
});

const characterGenderFilterType = new GraphQLEnumType({
  name: 'CharacterGenderFilter',
  values: {
    Female: { value: 'Female' },
    Male: { value: 'Male' },
    Genderless: { value: 'Genderless' },
    unknown: { value: 'unknown' },
  },
});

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
          args: {
            name: {
              type: GraphQLString,
            },
            status: {
              type: characterStatusFilterType,
            },
            species: {
              type: GraphQLString,
            },
            gender: {
              type: characterGenderFilterType,
            },
            origin: {
              type: GraphQLString,
            },
          },
          resolve: (_source, args) => services.listCharacters(args),
        },
        characterNotes: {
          type: new GraphQLNonNull(
            new GraphQLList(new GraphQLNonNull(noteType)),
          ),
          args: {
            characterId: {
              type: new GraphQLNonNull(GraphQLInt),
            },
          },
          resolve: (_source, args) =>
            services.listCharacterNotes(args.characterId),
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
