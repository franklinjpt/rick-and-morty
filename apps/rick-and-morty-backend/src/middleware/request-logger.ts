import type { Request, Response, NextFunction } from 'express';

const formatBytes = (bytes: number): string => {
  if (bytes < 1024) return `${bytes}b`;
  return `${(bytes / 1024).toFixed(1)}kb`;
};

// Extract GraphQL operation name and type from the request body
const getGraphqlInfo = (req: Request): string | null => {
  const body = req.body as
    | { query?: string; operationName?: string }
    | undefined;
  if (!body?.query) return null;

  const operationName = body.operationName;
  const typeMatch = body.query.match(/^\s*(query|mutation|subscription)/);
  const type = typeMatch?.[1] ?? 'query';

  return `${type} ${operationName ?? 'anonymous'}`;
};

export const requestLogger = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const start = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - start;
    const timestamp = new Date().toISOString();
    const contentLength = res.getHeader('content-length');
    const size = contentLength ? formatBytes(Number(contentLength)) : '0b';
    const graphqlInfo = getGraphqlInfo(req);
    const suffix = graphqlInfo ? ` | ${graphqlInfo}` : '';

    console.log(
      `${timestamp} ${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms | ${size}${suffix}`,
    );
  });

  next();
};
