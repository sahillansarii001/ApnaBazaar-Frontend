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
  CouponDiscountType,
  CouponRecord,
  PendingVendorApplication,
  PlatformCustomer,
  PlatformOrderRecord,
  PlatformUser,
  SupportTicketRecord,
  SupportTicketStatus,
} from '@/types/domain';

export interface UpsertCouponPayload {
  code: string;
  title: string;
  discountType: CouponDiscountType;
  discountValue: number;
  minOrderValue: number;
  maxDiscountAmount?: number;
  startsAt?: string;
  expiresAt?: string;
  usageLimit: number;
  perUserLimit: number;
  firstGroupOrderOnly: boolean;
  isActive: boolean;
}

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
    vehicleType?: string;
    vehicleNumber?: string;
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
  supportTickets?: SupportTicketRecord[];
  buildings?: { _id: string; name: string; area: string; approvalStatus: string }[];
  coupons?: CouponRecord[];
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
    token?: string,
    reviewNote?: string
  ): Promise<void> {
    if (appEnv.useMockData) return;
    await requestJson(`/admin/vendors/applications/${applicationId}`, {
      method: 'PATCH',
      body: {
        decision,
        ...(reviewNote?.trim() ? { reviewNote: reviewNote.trim() } : {}),
      },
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

  async verifyBuilding(
    buildingId: string,
    decision: 'APPROVED' | 'REJECTED',
    token?: string
  ): Promise<void> {
    if (appEnv.useMockData) return;
    await requestJson(`/admin/buildings/${buildingId}/verification`, {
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

  async deleteUserAccount(userId: string, token?: string): Promise<void> {
    if (appEnv.useMockData) return;
    await requestJson(`/admin/users/${userId}`, {
      method: 'DELETE',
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

  async fetchSupportTickets(token?: string): Promise<SupportTicketRecord[]> {
    if (appEnv.useMockData) {
      return supportTicketsSeed;
    }
    const apiResponse = await requestJson<ApiResponse<SupportTicketRecord[]>>(
      '/support/tickets',
      { token }
    );
    return apiResponse.data;
  },

  async replySupportTicket(
    ticketId: string,
    message: string,
    token?: string
  ): Promise<void> {
    if (appEnv.useMockData) return;
    await requestJson(`/support/tickets/${ticketId}/replies`, {
      method: 'POST',
      body: { message },
      token,
    });
  },

  async updateSupportTicketStatus(
    ticketId: string,
    status: SupportTicketStatus,
    resolutionNote?: string,
    token?: string
  ): Promise<void> {
    if (appEnv.useMockData) return;
    await requestJson(`/support/tickets/${ticketId}/status`, {
      method: 'PATCH',
      body: {
        status,
        ...(resolutionNote?.trim() ? { resolutionNote: resolutionNote.trim() } : {}),
      },
      token,
    });
  },

  async fetchCoupons(token?: string): Promise<CouponRecord[]> {
    if (appEnv.useMockData) {
      return couponsSeed;
    }
    const apiResponse = await requestJson<ApiResponse<CouponRecord[]>>('/coupons', {
      token,
    });
    return apiResponse.data;
  },

  async createCoupon(
    payload: UpsertCouponPayload,
    token?: string
  ): Promise<CouponRecord> {
    if (appEnv.useMockData) {
      return {
        _id: `cpn-${Date.now()}`,
        usedCount: 0,
        ...payload,
      };
    }
    const apiResponse = await requestJson<ApiResponse<CouponRecord>>('/coupons', {
      method: 'POST',
      body: payload,
      token,
    });
    return apiResponse.data;
  },

  async updateCoupon(
    couponId: string,
    payload: Partial<UpsertCouponPayload>,
    token?: string
  ): Promise<CouponRecord> {
    if (appEnv.useMockData) {
      return {
        _id: couponId,
        code: payload.code ?? 'CODE',
        title: payload.title ?? 'Coupon',
        discountType: payload.discountType ?? 'PERCENTAGE',
        discountValue: payload.discountValue ?? 10,
        minOrderValue: payload.minOrderValue ?? 0,
        usageLimit: payload.usageLimit ?? 100,
        usedCount: 0,
        perUserLimit: payload.perUserLimit ?? 1,
        firstGroupOrderOnly: payload.firstGroupOrderOnly ?? false,
        isActive: payload.isActive ?? true,
      };
    }
    const apiResponse = await requestJson<ApiResponse<CouponRecord>>(
      `/coupons/${couponId}`,
      {
        method: 'PATCH',
        body: payload,
        token,
      }
    );
    return apiResponse.data;
  },

  async toggleCouponActive(
    couponId: string,
    isActive?: boolean,
    token?: string
  ): Promise<CouponRecord | null> {
    if (appEnv.useMockData) return null;
    const apiResponse = await requestJson<ApiResponse<CouponRecord>>(
      `/coupons/${couponId}/toggle`,
      {
        method: 'PATCH',
        body: isActive !== undefined ? { isActive } : {},
        token,
      }
    );
    return apiResponse.data;
  },

  async deleteCoupon(couponId: string, token?: string): Promise<void> {
    if (appEnv.useMockData) return;
    await requestJson(`/coupons/${couponId}`, {
      method: 'DELETE',
      token,
    });
  },
};
