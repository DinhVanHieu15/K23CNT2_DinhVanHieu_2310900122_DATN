import { apiClient } from './apiClient';
import {
  BillingPaymentConfig,
  BillingTransaction,
  UserAnalyticsData,
  UserProfile
} from '../types';

export const authApi = {
  login: async (email: string, password: string) => {
    const res = await apiClient.post<{ success: boolean; token: string; user: UserProfile }>(
      '/auth/login',
      { email, password }
    );
    return res.data;
  },

  requestPasswordReset: async (email: string) => {
    const res = await apiClient.post<{ success: boolean; message: string }>(
      '/auth/forgot-password',
      { email },
      { timeout: 30000 }
    );
    return res.data;
  },

  verifyPasswordResetCode: async (identifier: string, code: string) => {
    const res = await apiClient.post<{ success: boolean; resetToken: string }>(
      '/auth/verify-reset-code',
      { identifier, email: identifier, phone: identifier, code }
    );
    return res.data;
  },

  resetPassword: async (identifier: string, resetToken: string, newPassword: string) => {
    const res = await apiClient.post<{ success: boolean; message: string }>(
      '/auth/reset-password',
      { identifier, email: identifier, phone: identifier, resetToken, newPassword }
    );
    return res.data;
  },

  signup: async (payload: {
    companyName: string;
    fullName: string;
    email: string;
    password: string;
    phone?: string;
  }) => {
    const res = await apiClient.post<{ success: boolean; token: string; user: UserProfile }>(
      '/auth/signup',
      payload
    );
    return res.data;
  },

  logout: async () => {
    try {
      await apiClient.post('/auth/logout');
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
  },

  getCurrentUser: async () => {
    const res = await apiClient.get<{ success: boolean; data: UserProfile }>('/auth/me');
    return res.data.data;
  },

  updateProfile: async (payload: {
    name?: string;
    avatar?: string;
    phone?: string;
    dob?: string;
    gender?: 'male' | 'female' | 'other';
    identityCard?: string;
    province?: string;
    district?: string;
    address?: string;
    highSchool?: string;
    graduationYear?: number;
    priorityArea?: string;
    priorityGroup?: string;
    companyName?: string;
    currentPassword?: string;
    newPassword?: string;
  }) => {
    const res = await apiClient.put<{ success: boolean; message?: string; data?: UserProfile }>(
      '/auth/profile',
      payload
    );
    return res.data;
  },

  uploadAvatar: async (fileOrBase64: File | string) => {
    if (typeof fileOrBase64 === 'string') {
      const res = await apiClient.post<{ success: boolean; message: string; avatarUrl: string }>(
        '/auth/avatar',
        { avatarBase64: fileOrBase64 }
      );
      return res.data;
    } else {
      const formData = new FormData();
      formData.append('avatar', fileOrBase64);
      const res = await apiClient.post<{ success: boolean; message: string; avatarUrl: string }>(
        '/auth/avatar',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        }
      );
      return res.data;
    }
  },

  getUserUsage: async () => {
    const res = await apiClient.get<{
      success: boolean;
      data: {
        usedMessages: number;
        maxMessages: number;
        baseMessages?: number;
        extraMessages?: number;
        percentage: number;
        remainingMessages: number;
        plan?: string;
      };
    }>('/users/usage');
    return res.data?.data || null;
  },

  getBillingHistory: async () => {
    const res = await apiClient.get<{ success: boolean; data: BillingTransaction[] }>('/billing/history');
    return res.data?.data || [];
  },

  getBillingPaymentConfig: async () => {
    const res = await apiClient.get<{ success: boolean; data: BillingPaymentConfig }>('/billing/payment-config');
    return res.data?.data || null;
  },

  purchaseAddon: async (payload: { packId: string }) => {
    const res = await apiClient.post<{
      success: boolean;
      message: string;
      transaction: BillingTransaction;
      newTotalExtra: number;
    }>('/billing/purchase-addon', payload);
    return res.data;
  },

  getUserBillingAnalytics: async () => {
    const res = await apiClient.get<{ success: boolean; data: UserAnalyticsData }>('/billing/analytics');
    return res.data?.data || null;
  }
};
