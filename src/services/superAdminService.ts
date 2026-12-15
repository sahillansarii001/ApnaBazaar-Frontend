import { appEnv } from '@/constants/env';
import {
  buildingsSeed,
  couponsSeed,
  deliveryPartnersSeed,
  groupCampaignsSeed,
  pendingVendorApplicationsSeed,
  platformCustomersSeed,
  platformUsersSeed,
  platformGmvBarsSeed,
  platformOrdersSeed,
  platformStatsSeed,
  refundsSeed,
  supportTicketsSeed,
  topPerformingShopsSeed,
} from '@/mocks/superAdminSeed';
import { requestJson } from '@/services/apiClient';
import type { ApiResponse } from '@/types/api';
import type {
  PendingVendorApplication,
  PlatformCustomer,
  PlatformOrderRecord,
  PlatformUser,
} from '@/types/domain';

export interface UpdatePlatformUserPayload {
  firstName?: string;
  lastName?: string;
  fullName?: string;
  phone?: string;
  email?: string;
  zone?: string;
  shopName?: string;
  designation?: string;
  vehicleType?: string;
  vehicleNumber?: string;
}

export interface SuperAdminSnapshot {
  customers: PlatformCustomer[];
  users?: PlatformUser[];
  vendorApplications: PendingVendorApplication[];
  orders: PlatformOrderRecord[];
  gmvBars: typeof platformGmvBarsSeed;
  topShops: typeof topPerformingShopsSeed;
  platformStats?: {
    totalRevenue: number;
    totalOrders: number;
    totalUsersCount?: number;
    customersCount: number;
    vendorsCount: number;
    pendingVendorsCount: number;
    deliveryPartnersCount: number;
    onlinePartnersCount: number;
    activeGroupDealsCount: number;
    openTicketsCount: number;
    pendingRefundsCount: number;
    groupSharePercent: number;
  };
  deliveryPartners?: {
    id: string;
    partnerCode: string;
    fullName: string;
    phone: string;
    zone: string;
    isOnline: boolean;
    verificationStatus: string;
    completedTrips: number;
  }[];
  refunds?: {
    _id: string;
    amount: number;
    reason: string;
    status: string;
  }[];
  supportTickets?: {
    _id: string;
    ticketCode: string;
    subject: string;
    status: string;
    priority: string;
  }[];
  buildings?: { _id: string; name: string; area: string; approvalStatus: string }[];
  coupons?: { _id: string; code: string; title: string; isActive: boolean }[];
  groupCampaigns?: {
    _id: string;
    campaignCode: string;
    title: string;
    currentQuantity: number;
    targetQuantity: number;
    status: string;
  }[];
}

export const superAdminService = {
  async fetchOverview(token?: string): Promise<SuperAdminSnapshot> {
    if (appEnv.useMockData) {
      return {
        customers: platformCustomersSeed,
        users: platformUsersSeed,
        vendorApplications: pendingVendorApplicationsSeed,
        orders: platformOrdersSeed,
        gmvBars: platformGmvBarsSeed,
        topShops: topPerformingShopsSeed,
        deliveryPartners: deliveryPartnersSeed,
        refunds: refundsSeed,
        supportTickets: supportTicketsSeed,
        buildings: buildingsSeed,
        coupons: couponsSeed,
        groupCampaigns: groupCampaignsSeed,
        platformStats: platformStatsSeed,
      };
    }
    const apiResponse = await requestJson<ApiResponse<SuperAdminSnapshot>>(
      '/admin/overview',
      { token }
    );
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

  async reviewDeliveryPartner(
    partnerId: string,
    decision: 'APPROVED' | 'REJECTED' | 'DOCS_REQUESTED',
    token?: string
  ): Promise<void> {
    if (appEnv.useMockData) return;
    await requestJson(`/admin/delivery-partners/${partnerId}/verification`, {
      method: 'PATCH',
      body: { decision },
      token,
    });
  },

  async updateCustomerStatus(
    customerId: string,
    status: 'active' | 'blocked',
    token?: string
  ): Promise<void> {
    if (appEnv.useMockData) return;
    await requestJson(`/admin/customers/${customerId}/status`, {
      method: 'PATCH',
      body: { status },
      token,
    });
  },

  async updateUserStatus(
    userId: string,
    status: 'active' | 'blocked',
    token?: string
  ): Promise<void> {
    if (appEnv.useMockData) return;
    await requestJson(`/admin/users/${userId}/status`, {
      method: 'PATCH',
      body: { status },
      token,
    });
  },

  async updateUserDetails(
    userId: string,
    payload: UpdatePlatformUserPayload,
    token?: string
  ): Promise<void> {
    if (appEnv.useMockData) return;
    await requestJson(`/admin/users/${userId}`, {
      method: 'PATCH',
      body: payload,
      token,
    });
  },

  async resetUserPassword(
    userId: string,
    newPassword: string,
    token?: string
  ): Promise<void> {
    if (appEnv.useMockData) return;
    await requestJson(`/admin/users/${userId}/password`, {
      method: 'PATCH',
      body: { newPassword },
      token,
    });
  },

  async decideRefund(
    refundId: string,
    decision: 'APPROVED' | 'REJECTED',
    token?: string
  ): Promise<void> {
    if (appEnv.useMockData) return;
    await requestJson(`/refunds/${refundId}/decision`, {
      method: 'PATCH',
      body: { decision },
      token,
    });
  },
};
