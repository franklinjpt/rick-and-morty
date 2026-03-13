import {
  GraphQLInt,
  GraphQLNonNull,
  GraphQLObjectType,
  GraphQLString,
} from 'graphql';

export const healthStatusType = new GraphQLObjectType({
  name: 'HealthStatus',
  fields: {
    status: {
      type: new GraphQLNonNull(GraphQLString),
    },
    timestamp: {
      type: new GraphQLNonNull(GraphQLString),
    },
    uptimeSeconds: {
      type: new GraphQLNonNull(GraphQLInt),
    },
    database: {
      type: new GraphQLNonNull(GraphQLString),
    },
    cache: {
      type: new GraphQLNonNull(GraphQLString),
    },
  },
});
