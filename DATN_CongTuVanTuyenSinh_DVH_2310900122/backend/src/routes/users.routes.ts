import { Router } from 'express';
import {
  getUsers,
  createUser,
  updateUserRole,
  updateUserStatus,
  deleteUser
} from '../controllers/usersController';
import { authenticateToken, requireAdmin } from '../auth/middleware';

const router = Router();

router.get(['/users', '/api/users'], authenticateToken, requireAdmin, getUsers);
router.post(['/users', '/api/users'], authenticateToken, requireAdmin, createUser);
router.put(['/users/:id/role', '/api/users/:id/role'], authenticateToken, requireAdmin, updateUserRole);
router.patch(['/users/:id/role', '/api/users/:id/role'], authenticateToken, requireAdmin, updateUserRole);
router.put(['/users/:id/status', '/api/users/:id/status'], authenticateToken, requireAdmin, updateUserStatus);
router.delete(['/users/:id', '/api/users/:id'], authenticateToken, requireAdmin, deleteUser);

export default router;
