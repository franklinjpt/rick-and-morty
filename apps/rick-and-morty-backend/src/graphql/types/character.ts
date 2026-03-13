import {
  GraphQLBoolean,
  GraphQLInt,
  GraphQLList,
  GraphQLNonNull,
  GraphQLObjectType,
  GraphQLString,
} from 'graphql';
import type { Character } from '@rick-and-morty/shared';
import type { AppServices } from '../../services/app-services.js';
import { noteType } from './note.js';

export const createCharacterType = (
  services: Pick<AppServices, 'listCharacterNotes'>,
) =>
  new GraphQLObjectType({
    name: 'Character',
    fields: {
      id: {
        type: new GraphQLNonNull(GraphQLInt),
      },
      name: {
        type: new GraphQLNonNull(GraphQLString),
      },
      species: {
        type: new GraphQLNonNull(GraphQLString),
      },
      status: {
        type: new GraphQLNonNull(GraphQLString),
      },
      gender: {
        type: new GraphQLNonNull(GraphQLString),
      },
      origin: {
        type: new GraphQLNonNull(GraphQLString),
      },
      image: {
        type: new GraphQLNonNull(GraphQLString),
      },
      isFavorite: {
        type: new GraphQLNonNull(GraphQLBoolean),
      },
      notes: {
        type: new GraphQLNonNull(new GraphQLList(new GraphQLNonNull(noteType))),
        resolve: (character: Character) =>
          services.listCharacterNotes(character.id),
      },
    },
  });
