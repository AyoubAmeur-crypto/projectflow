import { Router } from 'express';
import { healthController } from '../controllers/health.controller';
import { asyncHandler } from '../middleware/async-handler';

const router = Router();

router.get('/', asyncHandler(healthController.check));

export default router;
