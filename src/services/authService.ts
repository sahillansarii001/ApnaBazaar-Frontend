import { requestJson } from '@/services/apiClient';
import type { ApiResponse, LoginRequest, RegisterRequest } from '@/types/api';
import type { UserSession } from '@/types/domain';

export const authService = {
  async login(payload: LoginRequest): Promise<UserSession> {
    const apiResponse = await requestJson<ApiResponse<UserSession>>('/auth/login', {
      method: 'POST',
      body: payload,
    });
    return apiResponse.data;
  },

  async register(payload: RegisterRequest): Promise<UserSession> {
    const apiResponse = await requestJson<ApiResponse<UserSession>>('/auth/register', {
      method: 'POST',
      body: payload,
    });
    return apiResponse.data;
  },

  async fetchSession(token: string): Promise<UserSession> {
    const apiResponse = await requestJson<ApiResponse<UserSession>>('/auth/me', {
      token,
    });
    return apiResponse.data;
  },

  async requestOtp(phone: string, purpose: 'LOGIN' | 'RECOVERY' = 'LOGIN') {
    const apiResponse = await requestJson<
      ApiResponse<{ phone: string; expiresInSeconds: number; smsDispatched: boolean }>
    >('/auth/otp/request', {
      method: 'POST',
      body: { phone, purpose },
    });
    return apiResponse.data;
  },

  async logout(token?: string): Promise<void> {
    if (!token) return;
    await requestJson('/auth/logout', { method: 'POST', token }).catch(() => {});
  },
};
