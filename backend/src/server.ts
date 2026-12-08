import { Server } from 'http';
import { app } from './app';
import { closePool, pingDatabase } from './config/db';
import { getEnv } from './config/env';

const MAX_DB_RETRIES = 15;
const RETRY_DELAY_MS = 2000;

async function waitForDatabase(): Promise<void> {
  for (let attempt = 1; attempt <= MAX_DB_RETRIES; attempt += 1) {
    try {
      await pingDatabase();
      console.log(`Database connection established on attempt ${attempt}`);
      return;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown DB error';
      console.warn(
        `Waiting for database (attempt ${attempt}/${MAX_DB_RETRIES}): ${message}`,
      );
      if (attempt === MAX_DB_RETRIES) {
        throw new Error('Exceeded maximum database connection attempts');
      }
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
    }
  }
}

async function start(): Promise<void> {
  const env = getEnv();
  await waitForDatabase();

  const server: Server = app.listen(env.port, '0.0.0.0', () => {
    console.log(`ProjectFlow backend listening on http://0.0.0.0:${env.port}`);
  });

  const shutdown = (signal: string) => {
    console.log(`Received ${signal}. Shutting down gracefully...`);
    server.close(async () => {
      try {
        await closePool();
        console.log('Database pool closed. Exiting.');
        process.exit(0);
      } catch (error) {
        console.error('Error closing database pool:', error);
        process.exit(1);
      }
    });

    setTimeout(() => {
      console.error('Forced shutdown after timeout.');
      process.exit(1);
    }, 10000).unref();
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

start().catch((error) => {
  console.error('Fatal startup error:', error);
  process.exit(1);
});
