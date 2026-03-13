import type {
  HealthStatus,
  ServiceConnectionStatus,
} from '@rick-and-morty/shared';
import type { Sequelize } from 'sequelize';

type CacheClient = {
  ping: () => Promise<string>;
};

const toConnectionStatus = (
  result: PromiseSettledResult<unknown>,
): ServiceConnectionStatus =>
  result.status === 'fulfilled' ? 'connected' : 'disconnected';

export const createHealthService = (
  sequelize: Sequelize,
  redisClient: CacheClient,
) => ({
  getHealthStatus: async (): Promise<HealthStatus> => {
    const [databaseResult, cacheResult] = await Promise.allSettled([
      sequelize.authenticate(),
      redisClient.ping(),
    ]);

    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor(process.uptime()),
      database: toConnectionStatus(databaseResult),
      cache: toConnectionStatus(cacheResult),
    };
  },
});
