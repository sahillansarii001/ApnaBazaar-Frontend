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
  assignments: DeliveryAssignment[];
  weeklyTrend: typeof deliveryWeeklyTrendSeed;
  payouts: DeliveryPayoutEntry[];
}

export const deliveryService = {
  async fetchWorkspace(): Promise<DeliveryWorkspaceSnapshot> {
    if (appEnv.useMockData) {
      return {
        assignments: deliveryAssignmentsSeed,
        weeklyTrend: deliveryWeeklyTrendSeed,
        payouts: deliveryPayoutsSeed,
      };
    }
    const apiResponse = await requestJson<ApiResponse<DeliveryWorkspaceSnapshot>>('/delivery/workspace');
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

  async verifyPackageQr(assignmentId: string, packageCode: string, token?: string): Promise<void> {
    if (appEnv.useMockData) return;
    await requestJson(`/delivery/assignments/${assignmentId}/verify-package`, {
      method: 'POST',
      body: { packageCode },
      token,
    });
  },
};
