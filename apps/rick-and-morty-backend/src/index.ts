import { startServer } from './server.js';

void startServer().catch((error: unknown) => {
  console.error('Unable to start the backend.', error);
  process.exit(1);
});
