import { create } from 'zustand';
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
import {
  superAdminService,
  type SuperAdminSnapshot,
  type UpdatePlatformUserPayload,
} from '@/services/superAdminService';
import { useSessionStore } from '@/store/sessionStore';
import type {
  PendingVendorApplication,
  PlatformCustomer,
  PlatformOrderRecord,
  PlatformUser,
} from '@/types/domain';

interface SuperAdminState {
  customers: PlatformCustomer[];
  users: PlatformUser[];
  vendorApplications: PendingVendorApplication[];
  orders: PlatformOrderRecord[];
  gmvBars: typeof platformGmvBarsSeed;
  topShops: typeof topPerformingShopsSeed;
  platformStats?: SuperAdminSnapshot['platformStats'];
  deliveryPartners: NonNullable<SuperAdminSnapshot['deliveryPartners']>;
  refunds: NonNullable<SuperAdminSnapshot['refunds']>;
  supportTickets: NonNullable<SuperAdminSnapshot['supportTickets']>;
  buildings: NonNullable<SuperAdminSnapshot['buildings']>;
  coupons: NonNullable<SuperAdminSnapshot['coupons']>;
  groupCampaigns: NonNullable<SuperAdminSnapshot['groupCampaigns']>;
  isLoading: boolean;
  syncError: string | null;
  hydrateAdminOverview: (token?: string) => Promise<void>;
  toggleCustomerAccount: (customerId: string) => void;
  toggleUserAccount: (userId: string) => void;
  updatePlatformUser: (userId: string, payload: UpdatePlatformUserPayload) => Promise<void>;
  changePlatformUserPassword: (userId: string, newPassword: string) => Promise<void>;
  deleteUserAccount: (userId: string) => Promise<void>;
  setVendorDecision: (
    applicationId: string,
    decision: PendingVendorApplication['status'],
    reviewNote?: string
  ) => Promise<void>;
  setDeliveryPartnerDecision: (
    partnerId: string,
    decision: 'APPROVED' | 'REJECTED'
  ) => Promise<void>;
  setBuildingDecision: (
    buildingId: string,
    decision: 'APPROVED' | 'REJECTED'
  ) => Promise<void>;
}

function getToken(): string | undefined {
  return useSessionStore.getState().session?.token;
}

export const useSuperAdminStore = create<SuperAdminState>((set, get) => ({
  customers: platformCustomersSeed,
  users: platformUsersSeed,
  vendorApplications: pendingVendorApplicationsSeed,
  orders: platformOrdersSeed,
  gmvBars: platformGmvBarsSeed,
  topShops: topPerformingShopsSeed,
  platformStats: platformStatsSeed,
  deliveryPartners: deliveryPartnersSeed,
  refunds: refundsSeed,
  supportTickets: supportTicketsSeed,
  buildings: buildingsSeed,
  coupons: couponsSeed,
  groupCampaigns: groupCampaignsSeed,
  isLoading: false,
  syncError: null,

  hydrateAdminOverview: async (explicitToken) => {
    const token = explicitToken ?? getToken();
    set({ isLoading: true, syncError: null });
    try {
      const overview = await superAdminService.fetchOverview(token);
      const fallbackUsers: PlatformUser[] = overview.customers.map((customer) => ({
        id: customer.userId ?? customer.id,
        userId: customer.userId ?? customer.id,
        role: customer.role ?? 'customer',
        roleLabel: customer.roleLabel ?? 'Customer',
        initials: customer.initials,
        fullName: customer.fullName,
        maskedPhone: customer.maskedPhone,
        joinedMonth: customer.joinedMonth,
        totalSpentText: customer.totalSpentText,
        summaryText: customer.totalSpentText,
        zone: customer.zone,
        status: customer.status,
        isNewToday: customer.isNewToday,
      }));
      set({
        customers: overview.customers,
        users: overview.users ?? fallbackUsers,
        vendorApplications: overview.vendorApplications,
        orders: overview.orders,
        gmvBars: overview.gmvBars,
        topShops: overview.topShops,
        platformStats: overview.platformStats ?? platformStatsSeed,
        deliveryPartners: overview.deliveryPartners ?? deliveryPartnersSeed,
        refunds: overview.refunds ?? refundsSeed,
        supportTickets: overview.supportTickets ?? supportTicketsSeed,
        buildings: overview.buildings ?? buildingsSeed,
        coupons: overview.coupons ?? couponsSeed,
        groupCampaigns: overview.groupCampaigns ?? groupCampaignsSeed,
        isLoading: false,
      });
    } catch (error) {
      set({
        isLoading: false,
        syncError: error instanceof Error ? error.message : 'Unable to sync platform overview',
      });
    }
  },

  toggleCustomerAccount: (customerId) => {
    const targetCustomer = get().customers.find((c) => c.id === customerId);
    const nextStatus = targetCustomer?.status === 'active' ? 'blocked' : 'active';

    set((state) => ({
      customers: state.customers.map((customer) =>
        customer.id === customerId ? { ...customer, status: nextStatus } : customer
      ),
    }));

    const token = getToken();
    if (!appEnv.useMockData && token) {
      superAdminService.updateCustomerStatus(customerId, nextStatus, token).catch(() => {});
    }
  },

  toggleUserAccount: (userId) => {
    const targetUser = get().users.find((u) => u.id === userId || u.userId === userId);
    if (!targetUser || targetUser.role === 'super-admin') return;
    const nextStatus = targetUser.status === 'active' ? 'blocked' : 'active';

    set((state) => ({
      users: state.users.map((user) =>
        user.id === userId || user.userId === userId ? { ...user, status: nextStatus } : user
      ),
      customers: state.customers.map((customer) =>
        customer.userId === userId || customer.id === userId
          ? { ...customer, status: nextStatus }
          : customer
      ),
    }));

    const token = getToken();
    if (!appEnv.useMockData && token) {
      superAdminService
        .updateUserStatus(targetUser.userId, nextStatus, token)
        .then(() => get().hydrateAdminOverview(token))
        .catch(() => {});
    }
  },

  updatePlatformUser: async (userId, payload) => {
    const token = getToken();
    if (!appEnv.useMockData && token) {
      await superAdminService.updateUserDetails(userId, payload, token);
      await get().hydrateAdminOverview(token);
      return;
    }

    const updatedFullName =
      payload.fullName?.trim() ||
      [payload.firstName?.trim(), payload.lastName?.trim()].filter(Boolean).join(' ');
    set((state) => ({
      users: state.users.map((user) =>
        user.id === userId || user.userId === userId
          ? {
              ...user,
              ...(payload.firstName !== undefined ? { firstName: payload.firstName } : {}),
              ...(payload.lastName !== undefined ? { lastName: payload.lastName } : {}),
              ...(updatedFullName ? { fullName: updatedFullName } : {}),
              ...(payload.phone ? { phone: payload.phone } : {}),
              ...(payload.email !== undefined ? { email: payload.email } : {}),
              ...(payload.zone ? { zone: payload.zone, shopArea: payload.zone } : {}),
              ...(payload.shopName ? { shopName: payload.shopName } : {}),
              ...(payload.designation ? { designation: payload.designation } : {}),
              ...(payload.vehicleType ? { vehicleType: payload.vehicleType } : {}),
              ...(payload.vehicleNumber !== undefined
                ? { vehicleNumber: payload.vehicleNumber }
                : {}),
            }
          : user
      ),
    }));
  },

  changePlatformUserPassword: async (userId, newPassword) => {
    const token = getToken();
    if (!appEnv.useMockData && token) {
      await superAdminService.resetUserPassword(userId, newPassword, token);
    }
  },

  deleteUserAccount: async (userId) => {
    set((state) => ({
      users: state.users.filter((u) => u.userId !== userId && u.id !== userId),
      customers: state.customers.filter((c) => c.userId !== userId && c.id !== userId),
      deliveryPartners: state.deliveryPartners.filter((p) => p.id !== userId),
    }));
    const token = getToken();
    if (!appEnv.useMockData && token) {
      await superAdminService.deleteUserAccount(userId, token);
      await get().hydrateAdminOverview(token);
    }
  },

  setVendorDecision: async (applicationId, decision, reviewNote) => {
    set((state) => ({
      vendorApplications: state.vendorApplications.map((application) =>
        application.id === applicationId ? { ...application, status: decision } : application
      ),
    }));

    const token = getToken();
    if (!appEnv.useMockData && token && decision !== 'pending') {
      await superAdminService.reviewVendorApplication(
        applicationId,
        decision,
        token,
        reviewNote
      );
      await get().hydrateAdminOverview(token);
    }
  },

  setDeliveryPartnerDecision: async (partnerId, decision) => {
    set((state) => ({
      deliveryPartners: state.deliveryPartners.map((partner) =>
        partner.id === partnerId ? { ...partner, verificationStatus: decision } : partner
      ),
    }));

    const token = getToken();
    if (!appEnv.useMockData && token) {
      await superAdminService.reviewDeliveryPartner(partnerId, decision, token);
      await get().hydrateAdminOverview(token);
    }
  },

  setBuildingDecision: async (buildingId, decision) => {
    set((state) => ({
      buildings: state.buildings.map((building) =>
        building._id === buildingId ? { ...building, approvalStatus: decision } : building
      ),
    }));

    const token = getToken();
    if (!appEnv.useMockData && token) {
      await superAdminService.verifyBuilding(buildingId, decision, token);
      await get().hydrateAdminOverview(token);
    }
  },
}));
