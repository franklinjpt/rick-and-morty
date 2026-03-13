import { createClient } from 'redis';
import type { Server } from 'node:http';
import { loadEnv } from './config/env.js';
import { registerModels } from './db/models/index.js';
import { createSequelize } from './db/sequelize.js';
import { createApp } from './app.js';
import { createCharacterService } from './services/character-service.js';
import { createHealthService } from './services/health-service.js';
import { createNoteService } from './services/note-service.js';

export const startServer = async () => {
  const env = loadEnv();
  const sequelize = createSequelize(env);
  const models = registerModels(sequelize);
  const redisClient = createClient({
    url: env.REDIS_URL,
  });

  await sequelize.authenticate();
  await redisClient.connect();

  const app = createApp(env, {
    ...createHealthService(sequelize, redisClient),
    ...createCharacterService(models, redisClient),
    ...createNoteService(models),
  });

  const server = await new Promise<Server>((resolve) => {
    const nextServer = app.listen(env.PORT, () => {
      console.log(
        `Backend running at http://localhost:${env.PORT}${env.GRAPHQL_PATH}`,
      );
      resolve(nextServer);
    });
  });

  const stopServer = async () => {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => {
        if (error) {
          reject(error);
          return;
        }

        resolve();
      });
    });

    await redisClient.quit();
    await sequelize.close();
  };

  const shutdown = () => {
    void stopServer()
      .catch((error: unknown) => {
        console.error('Failed to shutdown cleanly.', error);
      })
      .finally(() => {
        process.exit(0);
      });
  };

  process.once('SIGINT', shutdown);
  process.once('SIGTERM', shutdown);

  return {
    server,
    stopServer,
  };
};
