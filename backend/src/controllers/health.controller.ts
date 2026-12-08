import { Request, Response } from 'express';
import { pingDatabase } from '../config/db';
import { ServiceUnavailableError } from '../exceptions/app-error';

export const healthController = {
  async check(_req: Request, res: Response): Promise<void> {
    try {
      await pingDatabase();
      res.status(200).json({
        data: {
          status: 'ok',
          database: 'connected',
          timestamp: new Date().toISOString(),
        },
      });
    } catch {
      throw new ServiceUnavailableError('Database connection unavailable');
    }
  },
};
