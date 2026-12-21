import { Router } from 'express';
import {
  handleAdmissionsChat,
  getConversationMessages,
  getCandidateConversations,
  submitMessageFeedback,
  deleteConversation
} from '../controllers/chatController';
import { authenticateToken } from '../auth/middleware';
import { chatAiLimiter } from '../middleware/rateLimiter';

const router = Router();

router.post('/chat/send', chatAiLimiter, handleAdmissionsChat);
router.post('/chat/messages', chatAiLimiter, handleAdmissionsChat);
router.get('/chat/conversations', authenticateToken, getCandidateConversations);
router.get('/chat/conversations/:id', authenticateToken, getConversationMessages);
router.get('/chat/conversations/:id/messages', authenticateToken, getConversationMessages);
router.post('/chat/feedback', submitMessageFeedback);
router.delete('/chat/conversations/:id', authenticateToken, deleteConversation);

export default router;
