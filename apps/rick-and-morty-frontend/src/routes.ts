import { type RouteConfig, index, route } from '@react-router/dev/routes';

export default [
  route('favicon.ico', './routes/favicon.ts'),
  route('characters/:characterId', './routes/CharacterDetailPage.tsx'),
  index('./routes/HomePage.tsx'),
] satisfies RouteConfig;
