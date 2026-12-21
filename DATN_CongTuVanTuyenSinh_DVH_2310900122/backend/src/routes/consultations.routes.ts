import { Router } from 'express';
import {
  createConsultationRequest,
  getMyConsultations,
  getStaffConsultations,
  updateConsultationStatus
} from '../controllers/consultationController';
import { authenticateToken, requireAuthenticated, requireStaff } from '../auth/middleware';

const router = Router();

router.post('/consultations', authenticateToken, createConsultationRequest);
router.get('/consultations/mine', authenticateToken, requireAuthenticated, getMyConsultations);
router.get('/consultations/my-requests', authenticateToken, requireAuthenticated, getMyConsultations);
router.get('/staff/consultations', authenticateToken, requireAuthenticated, requireStaff, getStaffConsultations);
router.put('/staff/consultations/:id/status', authenticateToken, requireAuthenticated, requireStaff, updateConsultationStatus);

export default router;
