import { requestJson } from '@/services/apiClient';
import type {
  ApiResponse,
  DigiLockerInitiateResponse,
  DigiLockerVerifiedResult,
  LoginRequest,
  RegisterRequest,
  SignupOtpRequest,
  SignupOtpRequestResponse,
  SignupOtpVerifyRequest,
  SignupOtpVerifyResponse,
  UpdateMyProfileRequest,
} from '@/types/api';
import type { UserSession } from '@/types/domain';

export const authService = {
  async login(payload: LoginRequest): Promise<UserSession> {
    const apiResponse = await requestJson<ApiResponse<UserSession>>('/auth/login', {
      method: 'POST',
      body: payload,
    });
    return apiResponse.data;
  },

  async requestSignupOtps(
    payload: SignupOtpRequest
  ): Promise<SignupOtpRequestResponse> {
    const apiResponse = await requestJson<ApiResponse<SignupOtpRequestResponse>>(
      '/auth/register/otp/request',
      {
        method: 'POST',
        body: payload,
      }
    );
    return apiResponse.data;
  },

  async verifySignupOtps(
    payload: SignupOtpVerifyRequest
  ): Promise<SignupOtpVerifyResponse> {
    const apiResponse = await requestJson<ApiResponse<SignupOtpVerifyResponse>>(
      '/auth/register/otp/verify',
      {
        method: 'POST',
        body: payload,
      }
    );
    return apiResponse.data;
  },

  async initiateDigiLocker(
    applicantName: string
  ): Promise<DigiLockerInitiateResponse> {
    const apiResponse = await requestJson<ApiResponse<DigiLockerInitiateResponse>>(
      '/auth/digilocker/initiate',
      {
        method: 'POST',
        body: { applicantName },
      }
    );
    return apiResponse.data;
  },

  async verifyDigiLockerSandbox(payload: {
    sessionId: string;
    aadhaarNumber: string;
    otp: string;
  }): Promise<DigiLockerVerifiedResult> {
    const apiResponse = await requestJson<ApiResponse<DigiLockerVerifiedResult>>(
      '/auth/digilocker/sandbox-verify',
      {
        method: 'POST',
        body: payload,
      }
    );
    return apiResponse.data;
  },

  async fetchDigiLockerStatus(sessionId: string): Promise<DigiLockerVerifiedResult> {
    const apiResponse = await requestJson<ApiResponse<DigiLockerVerifiedResult>>(
      `/auth/digilocker/status/${encodeURIComponent(sessionId)}`
    );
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

  async updateMyProfile(
    payload: UpdateMyProfileRequest,
    token: string
  ): Promise<UserSession> {
    const apiResponse = await requestJson<ApiResponse<UserSession>>('/users/me', {
      method: 'PATCH',
      body: payload,
      token,
    });
    return apiResponse.data;
  },

  async requestOtp(phone: string, purpose: 'LOGIN' | 'RECOVERY' = 'LOGIN') {
    const apiResponse = await requestJson<
      ApiResponse<{
        phone: string;
        expiresInSeconds: number;
        whatsappDispatched: boolean;
        emailDispatched: boolean;
      }>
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
