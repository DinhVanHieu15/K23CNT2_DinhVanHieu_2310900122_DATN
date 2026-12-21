import { apiClient } from './apiClient';
import {
  AccountUser,
  BotNode,
  FAQItem,
  KnowledgeDocument,
  UserRole
} from '../types';

export const adminApi = {
  // User Management
  getUsers: async () => {
    const res = await apiClient.get<{ success: boolean; data: AccountUser[] }>('/users');
    return res.data.data;
  },

  updateUserRole: async (userId: string, role: UserRole) => {
    const res = await apiClient.patch<{ success: boolean; data: AccountUser }>(`/users/${userId}/role`, { role });
    return res.data.data;
  },

  deleteUser: async (userId: string) => {
    const res = await apiClient.delete<{ success: boolean; message: string }>(`/users/${userId}`);
    return res.data;
  },

  createUserAdmin: async (payload: { email: string; password: string; fullName: string; phone?: string; role: string }) => {
    const res = await apiClient.post<{ success: boolean; message: string; data: any }>('/users', payload);
    return res.data;
  },

  toggleUserStatusAdmin: async (userId: string | number, isActive: boolean) => {
    const res = await apiClient.put<{ success: boolean; message: string }>(`/users/${userId}/status`, { isActive });
    return res.data;
  },

  checkHealth: async () => {
    try {
      const res = await apiClient.get('/health');
      return res.data;
    } catch {
      console.error('Health check request failed.');
      return null;
    }
  },

  // Staff Consultations
  getStaffConsultations: async (params?: { status?: string; search?: string; programId?: number }) => {
    const res = await apiClient.get<{ success: boolean; data: any[] }>('/v1/staff/consultations', { params });
    return res.data?.data || [];
  },

  updateConsultationStatus: async (id: number, payload: { status: string; note?: string; callResult?: string }) => {
    const res = await apiClient.put<{ success: boolean; message: string }>(`/v1/staff/consultations/${id}/status`, payload);
    return res.data;
  },

  // Admin Overview, Analytics & Audit Logs
  getAdminOverviewDetailed: async () => {
    const res = await apiClient.get<{ success: boolean; data: any }>('/v1/admin/overview-detailed');
    return res.data?.data;
  },

  getAdminAnalytics: async () => {
    const res = await apiClient.get<{ success: boolean; data: any }>('/v1/admin/analytics');
    return res.data?.data;
  },

  getAuditLogs: async (params?: { page?: number; limit?: number }) => {
    const res = await apiClient.get<{ success: boolean; pagination: any; data: any[] }>('/v1/admin/audit-logs', { params });
    return res.data;
  },

  // Admin Conversations & Live Staff Handoff
  getAdminConversations: async (params?: { page?: number; limit?: number; search?: string }) => {
    const res = await apiClient.get<{ success: boolean; pagination: any; data: any[] }>('/v1/admin/conversations', { params });
    return res.data;
  },

  getAdminConversationDetail: async (id: string) => {
    const res = await apiClient.get<{ success: boolean; data: { conversation: any; messages: any[] } }>(`/v1/admin/conversations/${id}`);
    return res.data?.data;
  },

  toggleConversationMode: async (id: string, mode: 'bot' | 'staff') => {
    const res = await apiClient.put<{ success: boolean; message: string; chat_mode: string; status: string; assigned_staff_name: string | null }>(
      `/v1/admin/conversations/${id}/mode`,
      { mode }
    );
    return res.data;
  },

  sendAdminStaffMessage: async (id: string, content: string) => {
    const res = await apiClient.post<{ success: boolean; message: string; data: any }>(
      `/v1/admin/conversations/${id}/messages`,
      { content }
    );
    return res.data;
  },

  // Admission Methods & Tuition Policies
  getAdmissionMethodsAdmin: async () => {
    const res = await apiClient.get<{ success: boolean; data: any[] }>('/v1/admin/methods');
    return res.data?.data || [];
  },

  createAdmissionMethod: async (payload: { name: string; code: string; description?: string }) => {
    const res = await apiClient.post<{ success: boolean; message: string }>('/v1/admin/methods', payload);
    return res.data;
  },

  updateAdmissionMethod: async (id: number, payload: { name: string; code: string; description?: string; isActive?: boolean }) => {
    const res = await apiClient.put<{ success: boolean; message: string }>(`/v1/admin/methods/${id}`, payload);
    return res.data;
  },

  deleteAdmissionMethod: async (id: number) => {
    const res = await apiClient.delete<{ success: boolean; message: string }>(`/v1/admin/methods/${id}`);
    return res.data;
  },

  getTuitionPoliciesAdmin: async () => {
    const res = await apiClient.get<{ success: boolean; data: any[] }>('/v1/admin/tuition');
    return res.data?.data || [];
  },

  createTuitionPolicy: async (payload: { programId: number; admissionYearId?: number; creditsPerYear?: number; tuitionPerCredit: number; estimatedAnnualFee?: number; notes?: string }) => {
    const res = await apiClient.post<{ success: boolean; message: string }>('/v1/admin/tuition', payload);
    return res.data;
  },

  // System Settings
  getAdminSettings: async () => {
    const res = await apiClient.get<{ success: boolean; data: any[]; settingsMap: Record<string, string> }>('/v1/admin/settings');
    return res.data;
  },

  updateAdminSetting: async (key: string, value: string) => {
    const res = await apiClient.put<{ success: boolean; message: string }>('/v1/admin/settings', { key, value });
    return res.data;
  },

  // RAG Documents
  getAdminDocuments: async () => {
    const res = await apiClient.get<{ success: boolean; data: any[] }>('/v1/admin/documents');
    return res.data?.data || [];
  },

  getDocumentChunksAdmin: async (documentId: number) => {
    const res = await apiClient.get<{ success: boolean; document: any; chunks: any[] }>(`/v1/admin/documents/${documentId}/chunks`);
    return res.data;
  },

  createKnowledgeDocument: async (payload: { title: string; admissionYearId?: number; totalChunks?: number; filePath?: string; chunks?: any[] }) => {
    const res = await apiClient.post<{ success: boolean; message: string; data: any }>('/v1/admin/documents', payload);
    return res.data;
  },

  ingestDocumentFromUrl: async (payload: { url: string; title?: string }) => {
    const res = await apiClient.post<{ success: boolean; message: string; data: any }>('/v1/admin/documents/url', payload);
    return res.data;
  },

  deleteKnowledgeDocument: async (id: number) => {
    const res = await apiClient.delete<{ success: boolean; message: string }>(`/v1/admin/documents/${id}`);
    return res.data;
  },

  reindexKnowledgeDocument: async (id: number) => {
    const res = await apiClient.post<{ success: boolean; message: string; status: string }>(`/v1/admin/documents/${id}/reindex`);
    return res.data;
  },

  uploadDocumentFile: async (formData: FormData) => {
    const res = await apiClient.post<{ success: boolean; message: string; data: any }>('/v1/admin/documents/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return res.data;
  },

  // Programs, Faculties, News & FAQs CRUD
  createProgramAdmin: async (payload: any) => {
    const res = await apiClient.post<{ success: boolean; message: string; data: any }>('/v1/admin/programs', payload);
    return res.data;
  },

  updateProgramAdmin: async (id: number, payload: any) => {
    const res = await apiClient.put<{ success: boolean; message: string }>('/v1/admin/programs/' + id, payload);
    return res.data;
  },

  deleteProgramAdmin: async (id: number) => {
    const res = await apiClient.delete<{ success: boolean; message: string }>('/v1/admin/programs/' + id);
    return res.data;
  },

  createFacultyAdmin: async (payload: any) => {
    const res = await apiClient.post<{ success: boolean; message: string; data: any }>('/v1/admin/faculties', payload);
    return res.data;
  },

  updateFacultyAdmin: async (id: number, payload: any) => {
    const res = await apiClient.put<{ success: boolean; message: string }>('/v1/admin/faculties/' + id, payload);
    return res.data;
  },

  createNewsAdmin: async (payload: any) => {
    const res = await apiClient.post<{ success: boolean; message: string; data: any }>('/v1/admin/news', payload);
    return res.data;
  },

  updateNewsAdmin: async (id: number, payload: any) => {
    const res = await apiClient.put<{ success: boolean; message: string }>('/v1/admin/news/' + id, payload);
    return res.data;
  },

  deleteNewsAdmin: async (id: number) => {
    const res = await apiClient.delete<{ success: boolean; message: string }>('/v1/admin/news/' + id);
    return res.data;
  },

  createFaqAdmin: async (payload: any) => {
    const res = await apiClient.post<{ success: boolean; message: string; data: any }>('/v1/admin/faqs', payload);
    return res.data;
  },

  updateFaqAdmin: async (id: number, payload: any) => {
    const res = await apiClient.put<{ success: boolean; message: string }>('/v1/admin/faqs/' + id, payload);
    return res.data;
  },

  deleteFaqAdmin: async (id: number) => {
    const res = await apiClient.delete<{ success: boolean; message: string }>('/v1/admin/faqs/' + id);
    return res.data;
  },

  // Legacy Admin/CRM/Bot Builder APIs (giữ nguyên tương thích ngược)
  getBotFlow: async () => {
    try {
      const res = await apiClient.get('/bot/flow');
      return res.data.data;
    } catch {
      return null;
    }
  },

  saveBotFlow: async (data: any) => {
    const res = await apiClient.post<{ data: { nodes: BotNode[]; config?: object } }>('/bot/flow', data);
    return res.data.data;
  },

  getFAQs: async () => {
    const res = await apiClient.get<{ data: FAQItem[] }>('/knowledge/faqs');
    return res.data.data;
  },

  createFAQ: async (question: string, answer: string, category: string) => {
    const res = await apiClient.post<{ data: FAQItem }>('/knowledge/faqs', { question, answer, category });
    return res.data.data;
  },

  deleteFAQ: async (id: string) => {
    await apiClient.delete(`/knowledge/faqs/${id}`);
  },

  getDocs: async () => {
    const res = await apiClient.get<{ data: KnowledgeDocument[] }>('/knowledge/docs');
    return res.data.data;
  },

  createDoc: async (payload: { name: string; size: string; type: string }) => {
    const res = await apiClient.post<{ data: KnowledgeDocument }>('/knowledge/docs', payload);
    return res.data.data;
  },

  getAnalytics: async () => {
    const res = await apiClient.get('/analytics');
    return res.data.data;
  },

  getChannelCustomers: async (channel?: string, search?: string) => {
    try {
      const res = await apiClient.get<{ success: boolean; data: any[] }>('/customers', {
        params: { channel, search }
      });
      return res.data.data || [];
    } catch {
      return [];
    }
  },

  getCustomerById: async (id: string) => {
    const res = await apiClient.get<{ success: boolean; data: any }>(`/customers/${id}`);
    return res.data.data;
  },

  updateCustomer: async (id: string, data: any) => {
    const res = await apiClient.put<{ success: boolean; data: any }>(`/customers/${id}`, data);
    return res.data.data;
  },

  mergeCustomers: async (primaryCustomerId: string, secondaryCustomerId: string) => {
    const res = await apiClient.post<{ success: boolean; message: string; data: any }>('/customers/merge', {
      primaryCustomerId,
      secondaryCustomerId
    });
    return res.data;
  },

  getChannelConfigs: async () => {
    try {
      const res = await apiClient.get<{ success: boolean; data: any[] }>('/channel-config');
      return res.data.data || [];
    } catch {
      return [];
    }
  },

  updateChannelConfig: async (channel: string, data: any) => {
    const res = await apiClient.put<{ success: boolean; message: string; data: any }>(`/channel-config/${channel}`, data);
    return res.data;
  },

  testChannelConnection: async (channel: string) => {
    const res = await apiClient.post<{ success: boolean; channel: string; latencyMs: number; message: string }>(
      `/channel-config/test-connection/${channel}`
    );
    return res.data;
  },

  simulateChannelMessage: async (payload: { channel: string; senderId?: string; senderName?: string; senderPhone?: string; content: string }) => {
    const res = await apiClient.post<{ success: boolean; message: string; data: any }>('/channel-config/simulate-message', payload);
    return res.data;
  },

  testIntentAccuracy: async () => {
    const res = await apiClient.get<{
      success: boolean;
      accuracyPercentage: number;
      passed: number;
      total: number;
      avgLatencyMs: number;
      details: any[];
    }>('/test-suite/intent-accuracy');
    return res.data;
  },

  testCustomQuery: async (text: string) => {
    const res = await apiClient.post<{
      success: boolean;
      query: string;
      intent: string;
      confidence: number;
      entities: any;
      latencyMs: number;
      needsHandoff: boolean;
    }>('/test-suite/query', { text });
    return res.data;
  },

  testChannelResponseTime: async (channel: string, message: string) => {
    const res = await apiClient.post<{
      success: boolean;
      channel: string;
      message: string;
      botReply: string;
      totalElapsedMs: number;
      serverProcessingMs: number;
      intent: string;
      handledBy: string;
    }>('/test-suite/response-time', { channel, message });
    return res.data;
  },

  testErrorSimulation: async (errorType: string) => {
    const res = await apiClient.post<{
      success: boolean;
      errorType: string;
      handled: boolean;
      message: string;
    }>('/test-suite/simulate-error', { errorType });
    return res.data;
  },

  getSecurityAuditStatus: async () => {
    const res = await apiClient.get<{
      success: boolean;
      securityChecks: Array<{ name: string; status: string; detail: string }>;
      auditedAt: string;
    }>('/test-suite/security-audit');
    return res.data;
  }
};
