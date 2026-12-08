import { Router } from 'express';
import { membersController } from '../controllers/members.controller';
import { asyncHandler } from '../middleware/async-handler';

const router = Router();

router.get('/', asyncHandler(membersController.list));

export default router;
