import { Router } from 'express';
import {
  createProgram,
  updateProgram,
  deleteProgram,
  createFaculty,
  updateFaculty,
  createScholarship
} from '../controllers/admissionController';
import {
  createNewsArticle,
  updateNewsArticle,
  deleteNewsArticle,
  createFaq,
  updateFaq,
  deleteFaq
} from '../controllers/contentController';
import {
  getAdminStats,
  getAuditLogs,
  getAdminDocuments,
  getDocumentChunksAdmin,
  createKnowledgeDocument,
  ingestDocumentFromUrl,
  deleteKnowledgeDocument,
  triggerDocumentReindex,
  uploadDocumentFile,
  getAdminOverviewDetailed,
  getAdminConversations,
  getAdminConversationDetail,
  toggleConversationChatMode,
  sendAdminStaffChatMessage,
  getAdmissionMethodsAdmin,
  createAdmissionMethod,
  updateAdmissionMethod,
  deleteAdmissionMethod,
  getTuitionPoliciesAdmin,
  createTuitionPolicy,
  getSystemSettingsAdmin,
  updateSystemSetting,
  getAdminAnalytics
} from '../controllers/adminController';
import { authenticateToken, requireAuthenticated, requireStaff, requireAdmin } from '../auth/middleware';
import { upload, handleUploadError } from '../middleware/uploadMiddleware';

const router = Router();

// Thống kê, phân tích & Nhật ký hệ thống
router.get('/admin/stats', authenticateToken, requireAuthenticated, requireAdmin, getAdminStats);
router.get('/admin/audit-logs', authenticateToken, requireAuthenticated, requireAdmin, getAuditLogs);
router.get('/admin/overview-detailed', authenticateToken, requireAuthenticated, requireStaff, getAdminOverviewDetailed);
router.get('/admin/analytics', authenticateToken, requireAuthenticated, requireStaff, getAdminAnalytics);

// Quản lý tài liệu RAG & Ingestion
router.get('/admin/documents', authenticateToken, requireAuthenticated, requireAdmin, getAdminDocuments);
router.get('/admin/documents/:id/chunks', authenticateToken, requireAuthenticated, requireAdmin, getDocumentChunksAdmin);
router.post('/admin/documents', authenticateToken, requireAuthenticated, requireAdmin, createKnowledgeDocument);
router.post('/admin/documents/url', authenticateToken, requireAuthenticated, requireAdmin, ingestDocumentFromUrl);
router.delete('/admin/documents/:id', authenticateToken, requireAuthenticated, requireAdmin, deleteKnowledgeDocument);
router.post(
  '/admin/documents/upload',
  authenticateToken,
  requireAuthenticated,
  requireStaff,
  upload.single('file'),
  handleUploadError,
  uploadDocumentFile
);
router.post('/admin/documents/:id/reindex', authenticateToken, requireAuthenticated, requireAdmin, triggerDocumentReindex);

// Quản lý ngành, khoa & học bổng
router.post('/admin/programs', authenticateToken, requireAuthenticated, requireAdmin, createProgram);
router.put('/admin/programs/:id', authenticateToken, requireAuthenticated, requireAdmin, updateProgram);
router.delete('/admin/programs/:id', authenticateToken, requireAuthenticated, requireAdmin, deleteProgram);
router.post('/admin/faculties', authenticateToken, requireAuthenticated, requireAdmin, createFaculty);
router.put('/admin/faculties/:id', authenticateToken, requireAuthenticated, requireAdmin, updateFaculty);
router.post('/admin/scholarships', authenticateToken, requireAuthenticated, requireAdmin, createScholarship);

// Quản lý tin tức & FAQ
router.post('/admin/news', authenticateToken, requireAuthenticated, requireStaff, createNewsArticle);
router.put('/admin/news/:id', authenticateToken, requireAuthenticated, requireStaff, updateNewsArticle);
router.delete('/admin/news/:id', authenticateToken, requireAuthenticated, requireStaff, deleteNewsArticle);
router.post('/admin/faqs', authenticateToken, requireAuthenticated, requireStaff, createFaq);
router.put('/admin/faqs/:id', authenticateToken, requireAuthenticated, requireStaff, updateFaq);
router.delete('/admin/faqs/:id', authenticateToken, requireAuthenticated, requireStaff, deleteFaq);

// Quản lý hội thoại chatbot & trực tuyến
router.get('/admin/conversations', authenticateToken, requireAuthenticated, requireStaff, getAdminConversations);
router.get('/admin/conversations/:id', authenticateToken, requireAuthenticated, requireStaff, getAdminConversationDetail);
router.put('/admin/conversations/:id/mode', authenticateToken, requireAuthenticated, requireStaff, toggleConversationChatMode);
router.post('/admin/conversations/:id/messages', authenticateToken, requireAuthenticated, requireStaff, sendAdminStaffChatMessage);

// Quản lý phương thức xét tuyển & học phí
router.get('/admin/methods', authenticateToken, requireAuthenticated, requireStaff, getAdmissionMethodsAdmin);
router.post('/admin/methods', authenticateToken, requireAuthenticated, requireAdmin, createAdmissionMethod);
router.put('/admin/methods/:id', authenticateToken, requireAuthenticated, requireAdmin, updateAdmissionMethod);
router.delete('/admin/methods/:id', authenticateToken, requireAuthenticated, requireAdmin, deleteAdmissionMethod);
router.get('/admin/tuition', authenticateToken, requireAuthenticated, requireStaff, getTuitionPoliciesAdmin);
router.post('/admin/tuition', authenticateToken, requireAuthenticated, requireAdmin, createTuitionPolicy);

// Cấu hình hệ thống
router.get('/admin/settings', authenticateToken, requireAuthenticated, requireAdmin, getSystemSettingsAdmin);
router.put('/admin/settings', authenticateToken, requireAuthenticated, requireAdmin, updateSystemSetting);

export default router;
