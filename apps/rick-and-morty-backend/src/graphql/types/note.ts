import {
  GraphQLInt,
  GraphQLNonNull,
  GraphQLObjectType,
  GraphQLString,
} from 'graphql';

export const noteType = new GraphQLObjectType({
  name: 'Note',
  fields: {
    id: {
      type: new GraphQLNonNull(GraphQLInt),
    },
    characterId: {
      type: new GraphQLNonNull(GraphQLInt),
    },
    content: {
      type: new GraphQLNonNull(GraphQLString),
    },
    createdAt: {
      type: new GraphQLNonNull(GraphQLString),
    },
    updatedAt: {
      type: new GraphQLNonNull(GraphQLString),
    },
  },
});
