import { Router } from 'express';
import authRoutes from './auth.routes';
import usersRoutes from './users.routes';
import programsRoutes from './programs.routes';
import chatRoutes from './chat.routes';
import consultationsRoutes from './consultations.routes';
import contentRoutes from './content.routes';
import adminRoutes from './admin.routes';
import healthRoutes from './health.routes';

/**
 * Bảng mục lục API chính thức (/api/v1/*)
 */
export const apiV1Router = Router();
apiV1Router.use(authRoutes);
apiV1Router.use(usersRoutes);
apiV1Router.use(programsRoutes);
apiV1Router.use(chatRoutes);
apiV1Router.use(consultationsRoutes);
apiV1Router.use(contentRoutes);
apiV1Router.use(adminRoutes);

/**
 * Router tương thích ngược cho các route gắn ở root/api (/auth/*, /api/auth/*, /users/*, /api/users/*)
 */
export const legacyRootRouter = Router();
legacyRootRouter.use(authRoutes);
legacyRootRouter.use(usersRoutes);

export { healthRoutes };
export default apiV1Router;
