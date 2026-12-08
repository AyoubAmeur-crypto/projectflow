import { Router } from 'express';
import { projectsController } from '../controllers/projects.controller';
import { tasksController } from '../controllers/tasks.controller';
import { asyncHandler } from '../middleware/async-handler';

const router = Router();

router.get('/', asyncHandler(projectsController.list));
router.post('/', asyncHandler(projectsController.create));
router.get('/:id', asyncHandler(projectsController.getById));
router.put('/:id', asyncHandler(projectsController.update));
router.delete('/:id', asyncHandler(projectsController.remove));

router.get('/:id/tasks', asyncHandler(tasksController.listByProject));
router.post('/:id/tasks', asyncHandler(tasksController.createForProject));

router.get('/:id/members', asyncHandler(projectsController.listMembers));
router.post('/:id/members', asyncHandler(projectsController.addMember));
router.delete('/:id/members/:memberId', asyncHandler(projectsController.removeMember));

export default router;
