import { apiRequest } from '../../api/client';
import type { LoginRequest, LoginResponse, UserProfile } from '../../api/types';

export const authApi = {
  login: (body: LoginRequest) => apiRequest<LoginResponse>('/auth/login', { method: 'POST', body }),
  logout: () => apiRequest<{ success: boolean }>('/auth/logout', { method: 'POST' }),
  /** The profile is spread at the top level of the body (no `data`). */
  me: async (): Promise<UserProfile> => {
    const { success: _success, ...profile } = await apiRequest<UserProfile & { success: boolean }>(
      '/auth/me',
    );
    return profile;
  },
};
