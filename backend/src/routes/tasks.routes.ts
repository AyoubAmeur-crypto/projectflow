import { Router } from 'express';
import { tasksController } from '../controllers/tasks.controller';
import { asyncHandler } from '../middleware/async-handler';

const router = Router();

router.get('/:id', asyncHandler(tasksController.getById));
router.put('/:id', asyncHandler(tasksController.update));
router.patch('/:id/move', asyncHandler(tasksController.move));
router.delete('/:id', asyncHandler(tasksController.remove));

router.get('/:id/comments', asyncHandler(tasksController.listComments));
router.post('/:id/comments', asyncHandler(tasksController.addComment));

export default router;
