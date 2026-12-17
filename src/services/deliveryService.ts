import { appEnv } from '@/constants/env';
import {
  deliveryAssignmentsSeed,
  deliveryPayoutsSeed,
  deliveryWeeklyTrendSeed,
} from '@/mocks/deliverySeed';
import { requestJson } from '@/services/apiClient';
import type { ApiResponse } from '@/types/api';
import type { DeliveryAssignment, DeliveryPayoutEntry } from '@/types/domain';

export interface DeliveryWorkspaceSnapshot {
  partner?: {
    id: string;
    partnerCode: string;
    zone: string;
    isOnline: boolean;
    verificationStatus: string;
    rating: number;
    todayDeliveries: number;
    todayEarnings: number;
    completedOrders: number;
    availableBalance: number;
  };
  assignments: DeliveryAssignment[];
  weeklyTrend: typeof deliveryWeeklyTrendSeed;
  payouts: DeliveryPayoutEntry[];
}

export const deliveryService = {
  async fetchWorkspace(token?: string): Promise<DeliveryWorkspaceSnapshot> {
    if (appEnv.useMockData) {
      return {
        assignments: deliveryAssignmentsSeed,
        weeklyTrend: deliveryWeeklyTrendSeed,
        payouts: deliveryPayoutsSeed,
      };
    }
    const apiResponse = await requestJson<ApiResponse<DeliveryWorkspaceSnapshot>>(
      '/delivery/workspace',
      { token }
    );
    return apiResponse.data;
  },

  async updateDutyState(isOnline: boolean, token?: string): Promise<void> {
    if (appEnv.useMockData) return;
    await requestJson('/delivery/duty-status', {
      method: 'PATCH',
      body: { isOnline },
      token,
    });
  },

  async updateLocation(latitude: number, longitude: number, token?: string): Promise<void> {
    if (appEnv.useMockData) return;
    await requestJson('/delivery/location', {
      method: 'POST',
      body: { latitude, longitude },
      token,
    });
  },

  async acceptAssignment(assignmentId: string, token?: string): Promise<void> {
    if (appEnv.useMockData) return;
    await requestJson(`/delivery/assignments/${assignmentId}/accept`, {
      method: 'POST',
      token,
    });
  },

  async rejectAssignment(assignmentId: string, token?: string): Promise<void> {
    if (appEnv.useMockData) return;
    await requestJson(`/delivery/assignments/${assignmentId}/reject`, {
      method: 'POST',
      token,
    });
  },

  async markOutForDelivery(assignmentId: string, token?: string): Promise<void> {
    if (appEnv.useMockData) return;
    await requestJson(`/delivery/assignments/${assignmentId}/out-for-delivery`, {
      method: 'POST',
      token,
    });
  },

  async verifyPackageQr(
    qrToken: string,
    purpose: 'PICKUP' | 'HANDOVER' = 'PICKUP',
    token?: string
  ) {
    if (appEnv.useMockData) return { verified: true, packageCode: 'PKG-MOCK' };
    const apiResponse = await requestJson<
      ApiResponse<{ verified: boolean; packageCode: string }>
    >('/qr/verify', {
      method: 'POST',
      body: { token: qrToken, purpose },
      token,
    });
    return apiResponse.data;
  },

  async issuePackageQrForScan(
    packageId: string,
    purpose: 'PICKUP' | 'HANDOVER',
    token?: string
  ) {
    const apiResponse = await requestJson<
      ApiResponse<{ token: string; qrDataUrl: string; packageCode: string }>
    >(`/qr/package/${packageId}/issue`, {
      method: 'POST',
      body: { purpose },
      token,
    });
    return apiResponse.data;
  },

  async completeDelivery(
    assignmentId: string,
    handoverQrToken?: string,
    token?: string
  ): Promise<void> {
    if (appEnv.useMockData) return;
    await requestJson(`/delivery/assignments/${assignmentId}/complete`, {
      method: 'POST',
      body: handoverQrToken ? { handoverQrToken } : {},
      token,
    });
  },

  async withdrawPayout(token?: string): Promise<void> {
    if (appEnv.useMockData) return;
    await requestJson('/delivery/payouts/withdraw', {
      method: 'POST',
      token,
    });
  },
};
