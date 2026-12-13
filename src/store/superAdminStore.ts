import { create } from 'zustand';
import {
  pendingVendorApplicationsSeed,
  platformCustomersSeed,
  platformGmvBarsSeed,
  platformOrdersSeed,
  topPerformingShopsSeed,
} from '@/mocks/superAdminSeed';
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
  toggleCustomerAccount: (customerId: string) => void;
  setVendorDecision: (
    applicationId: string,
    decision: PendingVendorApplication['status']
  ) => void;
}

export const useSuperAdminStore = create<SuperAdminState>((set) => ({
  customers: platformCustomersSeed,
  vendorApplications: pendingVendorApplicationsSeed,
  orders: platformOrdersSeed,
  gmvBars: platformGmvBarsSeed,
  topShops: topPerformingShopsSeed,

  toggleCustomerAccount: (customerId) =>
    set((state) => ({
      customers: state.customers.map((customer) =>
        customer.id === customerId
          ? {
              ...customer,
              status: customer.status === 'active' ? 'blocked' : 'active',
            }
          : customer
      ),
    })),

  setVendorDecision: (applicationId, decision) =>
    set((state) => ({
      vendorApplications: state.vendorApplications.map((application) =>
        application.id === applicationId ? { ...application, status: decision } : application
      ),
    })),
}));
