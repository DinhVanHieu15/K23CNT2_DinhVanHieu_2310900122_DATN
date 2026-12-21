import { apiClient } from './apiClient';

export interface WidgetMessage {
  id: string;
  sender: 'user' | 'bot' | 'agent';
  content: string;
  timestamp?: string;
  quickReplies?: Array<{ id?: string; label: string; payload?: string }>;
  cards?: Array<{ image?: string; title: string; price?: string; description?: string }>;
}

interface WidgetMessageResponse {
  success: boolean;
  data: {
    userMessage: WidgetMessage;
    botReply: WidgetMessage;
    reply: string;
  };
}

export const chatApi = {
  // Admissions Chatbot RAG APIs (/api/v1/chat/*)
  sendAdmissionsChatMessage: async (message: string, conversationId?: string) => {
    const res = await apiClient.post<{
      success: boolean;
      data: {
        conversationId: string;
        userMessage: any;
        botReply: {
          id: string;
          sender: 'bot';
          content: string;
          sources?: Array<{
            documentName: string;
            sectionTitle?: string;
            pageNumber?: number;
            sourceUrl?: string;
            citationText?: string;
            confidenceScore?: number;
          }>;
          quickReplies?: Array<{ id: string; label: string; payload: string }>;
        };
      };
    }>('/v1/chat/send', { message, conversationId, channel: 'website' });
    return res.data?.data;
  },

  getAdmissionsConversations: async (queryString?: string) => {
    try {
      const res = await apiClient.get<{ success: boolean; data: any[] }>(`/v1/chat/conversations${queryString || ''}`);
      return res.data?.data || [];
    } catch {
      return [];
    }
  },

  getAdmissionsConversationMessages: async (conversationId: string) => {
    const res = await apiClient.get<{ success: boolean; data: any[] }>(`/v1/chat/conversations/${conversationId}/messages`);
    return res.data?.data || [];
  },

  sendChatMessageFeedback: async (messageId: string, rating: number, reason?: string) => {
    const res = await apiClient.post<{ success: boolean; message: string }>('/v1/chat/feedback', {
      messageId,
      rating,
      reason
    });
    return res.data;
  },

  deleteAdmissionsConversation: async (conversationId: string) => {
    const res = await apiClient.delete<{ success: boolean; message: string }>(`/v1/chat/conversations/${conversationId}`);
    return res.data;
  },

  // Widget & Legacy Conversation Client APIs
  sendWidgetMessage: async (content: string) => {
    try {
      const res = await apiClient.post<WidgetMessageResponse>(
        '/widget/send',
        { content },
        { timeout: 35000, withCredentials: true }
      );
      return res.data?.data || null;
    } catch {
      console.error('Widget message request failed.');
      return null;
    }
  },

  getWidgetMessages: async () => {
    const res = await apiClient.get<{ success: boolean; data: WidgetMessage[] }>(
      '/widget/messages',
      { withCredentials: true }
    );
    return res.data.data;
  },

  sendConversationMessage: async (conversationId: string, content: string, sender: 'user' | 'agent' | 'bot' = 'user') => {
    try {
      const res = await apiClient.post(`/conversations/${conversationId}/messages`, { content, sender }, { timeout: 35000 });
      return res.data?.data || null;
    } catch {
      return null;
    }
  },

  getConversations: async (channel?: string, status?: string, search?: string) => {
    const res = await apiClient.get('/conversations', { params: { channel, status, search } });
    return res.data.data;
  },

  getMessages: async (conversationId: string) => {
    const res = await apiClient.get(`/conversations/${conversationId}/messages`);
    return res.data.data;
  },

  sendMessage: async (conversationId: string, content: string, sender: string = 'agent') => {
    try {
      const res = await apiClient.post(`/conversations/${conversationId}/messages`, {
        content,
        sender
      });
      return res.data.data;
    } catch {
      return null;
    }
  },

  toggleBotSwitch: async (conversationId: string) => {
    const res = await apiClient.post(`/conversations/${conversationId}/toggle-bot`);
    return res.data;
  },

  markAsRead: async (conversationId: string) => {
    try {
      const res = await apiClient.post(`/conversations/${conversationId}/read`);
      return res.data;
    } catch {
      return null;
    }
  },

  getOrCreateUserConversation: async (userId: string, userName: string, userEmail: string) => {
    try {
      const res = await apiClient.post('/conversations/user-session', {
        userId,
        userName,
        userEmail
      });
      return res.data?.data || null;
    } catch {
      return null;
    }
  }
};
