import { apiClient } from './apiClient';
import {
  AdmissionMethod,
  ConsultationRequestPayload,
  FAQItemData,
  Faculty,
  NewsArticleItem,
  Program,
  ProgramDetail,
  Scholarship
} from '../types';

export const admissionsApi = {
  getFaculties: async () => {
    const res = await apiClient.get<{ success: boolean; data: Faculty[] }>('/v1/faculties');
    return res.data.data;
  },

  getFacultyBySlug: async (slug: string) => {
    const res = await apiClient.get<{ success: boolean; data: Faculty & { programs: Program[] } }>(`/v1/faculties/${slug}`);
    return res.data.data;
  },

  getPrograms: async (params?: { keyword?: string; facultyId?: number }) => {
    const res = await apiClient.get<{ success: boolean; data: Program[] }>('/v1/programs', { params });
    return res.data.data;
  },

  getProgramBySlug: async (slug: string) => {
    const res = await apiClient.get<{ success: boolean; data: ProgramDetail }>(`/v1/programs/${slug}`);
    return res.data.data;
  },

  getAdmissionMethods: async () => {
    const res = await apiClient.get<{ success: boolean; data: AdmissionMethod[] }>('/v1/admissions/methods');
    return res.data.data;
  },

  getScholarships: async () => {
    const res = await apiClient.get<{ success: boolean; data: Scholarship[] }>('/v1/admissions/scholarships');
    return res.data.data;
  },

  submitConsultation: async (payload: ConsultationRequestPayload) => {
    const res = await apiClient.post<{ success: boolean; message: string; data: any }>('/v1/consultations', payload);
    return res.data;
  },

  getMyConsultations: async () => {
    try {
      const res = await apiClient.get<{ success: boolean; data: any[] }>('/v1/consultations/my-requests');
      return res.data?.data || [];
    } catch {
      return [];
    }
  },

  getNewsArticles: async (params?: { categorySlug?: string; limit?: number; page?: number }) => {
    const res = await apiClient.get<{ success: boolean; data: NewsArticleItem[] }>('/v1/news', { params });
    return res.data.data;
  },

  getNewsDetail: async (slug: string) => {
    const res = await apiClient.get<{ success: boolean; data: NewsArticleItem }>(`/v1/news/${slug}`);
    return res.data.data;
  },

  getFaqs: async (category?: string) => {
    const res = await apiClient.get<{ success: boolean; data: FAQItemData[] }>('/v1/faqs', { params: { category } });
    return res.data.data;
  }
};
