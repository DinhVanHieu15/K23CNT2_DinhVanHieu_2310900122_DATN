import { apiClient, API_BASE_URL } from './apiClient';
import { authApi } from './auth.api';
import { admissionsApi } from './admissions.api';
import { chatApi, type WidgetMessage } from './chat.api';
import { adminApi } from './admin.api';

export { apiClient, API_BASE_URL, authApi, admissionsApi, chatApi, adminApi };
export type { WidgetMessage };

/**
 * Cổng dịch vụ hợp nhất cho toàn bộ Frontend (tương thích ngược với các page hiện tại)
 */
export const apiService = {
  ...authApi,
  ...admissionsApi,
  ...chatApi,
  ...adminApi
};
