import { Router } from 'express';
import healthRoutes from './health.routes';
import membersRoutes from './members.routes';
import projectsRoutes from './projects.routes';
import tasksRoutes from './tasks.routes';

const apiRouter = Router();

apiRouter.use('/health', healthRoutes);
apiRouter.use('/projects', projectsRoutes);
apiRouter.use('/tasks', tasksRoutes);
apiRouter.use('/members', membersRoutes);

export default apiRouter;
