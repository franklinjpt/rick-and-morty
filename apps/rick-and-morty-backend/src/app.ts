import express from 'express';
import { createYoga } from 'graphql-yoga';
import type { AppEnv } from './config/env.js';
import { createAppSchema } from './graphql/schema.js';
import { requestLogger } from './middleware/request-logger.js';
import type { AppServices } from './services/app-services.js';

export const createApp = (env: AppEnv, services: AppServices) => {
  const app = express();

  const yoga = createYoga({
    schema: createAppSchema(services),
    graphqlEndpoint: env.GRAPHQL_PATH,
    cors: {
      origin: env.CORS_ORIGIN,
      credentials: true,
    },
    graphiql: env.NODE_ENV !== 'production',
  });

  app.use(express.json());
  app.use(requestLogger);

  app.use(env.GRAPHQL_PATH, yoga);

  app.get('/healthz', (_request, response) => {
    response.json({
      status: 'ok',
    });
  });

  return app;
};
