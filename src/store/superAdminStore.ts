import { create } from 'zustand';
import { appEnv } from '@/constants/env';
import {
  buildingsSeed,
  couponsSeed,
  deliveryPartnersSeed,
  groupCampaignsSeed,
  pendingVendorApplicationsSeed,
  platformCustomersSeed,
  platformGmvBarsSeed,
  platformOrdersSeed,
  platformStatsSeed,
  refundsSeed,
  supportTicketsSeed,
  topPerformingShopsSeed,
} from '@/mocks/superAdminSeed';
import { superAdminService, type SuperAdminSnapshot } from '@/services/superAdminService';
import { useSessionStore } from '@/store/sessionStore';
import type {
  PendingVendorApplication,
  PlatformCustomer,
  PlatformOrderRecord,
} from '@/types/domain';

interface SuperAdminState {
  customers: PlatformCustomer[];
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
  setVendorDecision: (
    applicationId: string,
    decision: PendingVendorApplication['status']
  ) => void;
  setDeliveryPartnerDecision: (
    partnerId: string,
    decision: 'APPROVED' | 'REJECTED'
  ) => Promise<void>;
}

function getToken(): string | undefined {
  return useSessionStore.getState().session?.token;
}

export const useSuperAdminStore = create<SuperAdminState>((set, get) => ({
  customers: platformCustomersSeed,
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
      set({
        customers: overview.customers,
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

  setVendorDecision: (applicationId, decision) => {
    set((state) => ({
      vendorApplications: state.vendorApplications.map((application) =>
        application.id === applicationId ? { ...application, status: decision } : application
      ),
    }));

    const token = getToken();
    if (!appEnv.useMockData && token && decision !== 'pending') {
      superAdminService
        .reviewVendorApplication(applicationId, decision, token)
        .catch(() => {});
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
}));
