import cors from 'cors';
import express, { Express } from 'express';
import helmet from 'helmet';
import { getEnv } from './config/env';
import { errorHandler } from './middleware/error-handler';
import { notFoundHandler } from './middleware/not-found';
import apiRouter from './routes';

export function createApp(): Express {
  const app = express();
  const env = getEnv();

  app.use(helmet());
  app.use(
    cors({
      origin: env.nodeEnv === 'production' ? env.corsOrigin : true,
      credentials: false,
    }),
  );
  app.use(express.json({ limit: '1mb' }));

  app.use('/api', apiRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

export const app = createApp();
