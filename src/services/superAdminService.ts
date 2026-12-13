import { appEnv } from '@/constants/env';
import {
  pendingVendorApplicationsSeed,
  platformCustomersSeed,
  platformGmvBarsSeed,
  platformOrdersSeed,
  topPerformingShopsSeed,
} from '@/mocks/superAdminSeed';
import { requestJson } from '@/services/apiClient';
import type { ApiResponse } from '@/types/api';
import type {
  PendingVendorApplication,
  PlatformCustomer,
  PlatformOrderRecord,
} from '@/types/domain';

export interface SuperAdminSnapshot {
  customers: PlatformCustomer[];
  vendorApplications: PendingVendorApplication[];
  orders: PlatformOrderRecord[];
  gmvBars: typeof platformGmvBarsSeed;
  topShops: typeof topPerformingShopsSeed;
}

export const superAdminService = {
  async fetchOverview(): Promise<SuperAdminSnapshot> {
    if (appEnv.useMockData) {
      return {
        customers: platformCustomersSeed,
        vendorApplications: pendingVendorApplicationsSeed,
        orders: platformOrdersSeed,
        gmvBars: platformGmvBarsSeed,
        topShops: topPerformingShopsSeed,
      };
    }
    const apiResponse = await requestJson<ApiResponse<SuperAdminSnapshot>>('/admin/overview');
    return apiResponse.data;
  },

  async reviewVendorApplication(
    applicationId: string,
    decision: 'approved' | 'rejected' | 'docs-requested',
    token?: string
  ): Promise<void> {
    if (appEnv.useMockData) return;
    await requestJson(`/admin/vendors/applications/${applicationId}`, {
      method: 'PATCH',
      body: { decision },
      token,
    });
  },
};
