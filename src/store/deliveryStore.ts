import { create } from 'zustand';
import { appEnv } from '@/constants/env';
import {
  deliveryAssignmentsSeed,
  deliveryPayoutsSeed,
  deliveryWeeklyTrendSeed,
} from '@/mocks/deliverySeed';
import { deliveryService } from '@/services/deliveryService';
import { useSessionStore } from '@/store/sessionStore';
import type { DeliveryAssignment, DeliveryPayoutEntry } from '@/types/domain';

interface DeliveryState {
  isOnline: boolean;
  partnerZone: string;
  partnerRating: number;
  todayDeliveries: number;
  todayEarnings: number;
  completedOrders: number;
  availableBalance: number;
  assignments: DeliveryAssignment[];
  weeklyTrend: typeof deliveryWeeklyTrendSeed;
  payouts: DeliveryPayoutEntry[];
  isLoading: boolean;
  syncError: string | null;
  hydrateDeliveryWorkspace: (token?: string) => Promise<void>;
  toggleOnline: () => void;
  acceptAssignment: (assignmentId: string) => Promise<boolean>;
  rejectAssignment: (assignmentId: string) => void;
  markOutForDelivery: (assignmentId: string) => Promise<boolean>;
  verifyPackageByCode: (assignmentId: string, packageCode?: string) => string | null;
  verifyPackageQrToken: (assignmentId: string, qrToken: string, purpose?: 'PICKUP' | 'HANDOVER') => Promise<string | null>;
  completeActiveDelivery: (assignmentId: string, handoverQrToken?: string) => Promise<void>;
  withdrawPayout: () => void;
}

function getToken(): string | undefined {
  return useSessionStore.getState().session?.token;
}

export const useDeliveryStore = create<DeliveryState>((set, get) => ({
  isOnline: true,
  partnerZone: 'Bengaluru Zone',
  partnerRating: 5.0,
  todayDeliveries: 0,
  todayEarnings: 0,
  completedOrders: 0,
  availableBalance: 0,
  assignments: appEnv.useMockData ? deliveryAssignmentsSeed : [],
  weeklyTrend: deliveryWeeklyTrendSeed,
  payouts: appEnv.useMockData ? deliveryPayoutsSeed : [],
  isLoading: false,
  syncError: null,

  hydrateDeliveryWorkspace: async (explicitToken) => {
    const token = explicitToken ?? getToken();
    set({ isLoading: true, syncError: null });
    try {
      const workspace = await deliveryService.fetchWorkspace(token);
      const completedList = workspace.assignments.filter((a) => a.status === 'completed');
      const calculatedDeliveries = completedList.length;
      const calculatedEarnings = completedList.reduce((sum, a) => sum + (a.payoutAmount || 0), 0);

      set({
        isOnline: workspace.partner?.isOnline ?? true,
        partnerZone: workspace.partner?.zone ?? 'Bengaluru Zone',
        partnerRating: workspace.partner?.rating ?? 5.0,
        todayDeliveries: workspace.partner?.todayDeliveries || calculatedDeliveries,
        todayEarnings: workspace.partner?.todayEarnings || calculatedEarnings,
        completedOrders: workspace.partner?.completedOrders || calculatedDeliveries,
        availableBalance: workspace.partner?.availableBalance || calculatedEarnings,
        assignments: workspace.assignments,
        weeklyTrend: workspace.weeklyTrend,
        payouts: workspace.payouts.length > 0 ? workspace.payouts : completedList.map((a) => ({
          id: a.id,
          title: `Order ${a.orderNumber} • Delivered`,
          subtitle: `${a.totalDistanceKm} km • Verified handover`,
          amount: a.payoutAmount,
        })),
        isLoading: false,
      });
    } catch (error) {
      set({
        isLoading: false,
        syncError: error instanceof Error ? error.message : 'Unable to sync delivery workspace',
      });
    }
  },

  toggleOnline: () => {
    const activeAssignment = get().assignments.find((a) => a.status === 'active');
    if (get().isOnline && activeAssignment) {
      set({
        syncError:
          'You cannot go offline while you have an active delivery. Please complete your current order first.',
      });
      return;
    }

    const nextOnline = !get().isOnline;
    set({ isOnline: nextOnline, syncError: null });
    const token = getToken();
    if (!appEnv.useMockData && token) {
      void deliveryService
        .updateDutyState(nextOnline, token)
        .then(() => get().hydrateDeliveryWorkspace(token))
        .catch((error) => {
          set({
            isOnline: !nextOnline,
            syncError: error instanceof Error ? error.message : 'Duty status update failed',
          });
        });
    }
  },

  acceptAssignment: async (assignmentId) => {
    if (!get().isOnline) {
      set({
        syncError:
          'You are currently offline. Switch duty status to Online to accept delivery assignments.',
      });
      return false;
    }

    const activeAssignment = get().assignments.find((a) => a.status === 'active');
    if (activeAssignment) {
      set({
        syncError:
          'You already have an active delivery. Please complete your current delivery first before accepting another order.',
      });
      return false;
    }

    const token = getToken();
    if (!appEnv.useMockData && token) {
      try {
        await deliveryService.acceptAssignment(assignmentId, token);
        await get().hydrateDeliveryWorkspace(token);
        set({ syncError: null });
        return true;
      } catch (error) {
        await get().hydrateDeliveryWorkspace(token);
        set({
          syncError: error instanceof Error ? error.message : 'Unable to claim delivery request',
        });
        return false;
      }
    }

    set((state) => ({
      syncError: null,
      assignments: state.assignments.map((assignment) =>
        assignment.id === assignmentId
          ? { ...assignment, status: 'active', tagLabel: 'Heading to Shop' }
          : assignment
      ),
    }));
    return true;
  },

  rejectAssignment: (assignmentId) => {
    set((state) => ({
      assignments: state.assignments.filter((assignment) => assignment.id !== assignmentId),
    }));
    const token = getToken();
    if (!appEnv.useMockData && token) {
      deliveryService.rejectAssignment(assignmentId, token).catch(() => {});
    }
  },

  markOutForDelivery: async (assignmentId) => {
    const token = getToken();
    if (!appEnv.useMockData && token) {
      try {
        await deliveryService.markOutForDelivery(assignmentId, token);
        await get().hydrateDeliveryWorkspace(token);
        return true;
      } catch (error) {
        set({
          syncError:
            error instanceof Error ? error.message : 'Unable to mark order out for delivery.',
        });
        return false;
      }
    }
    return true;
  },

  verifyPackageByCode: (assignmentId, packageCode) => {
    const matchingAssignment = get().assignments.find(
      (assignment) => assignment.id === assignmentId
    );
    if (!matchingAssignment) return null;

    const targetPackage = packageCode
      ? matchingAssignment.packages.find(
          (packageItem) => packageItem.code.toLowerCase() === packageCode.toLowerCase()
        )
      : matchingAssignment.packages.find((packageItem) => !packageItem.verified);

    if (!targetPackage) return null;

    if (!appEnv.useMockData) {
      if (packageCode && packageCode.startsWith('ABQR1.')) {
        void get().verifyPackageQrToken(assignmentId, packageCode, 'PICKUP');
        return packageCode;
      }
      return null;
    }

    set((state) => ({
      assignments: state.assignments.map((assignment) =>
        assignment.id !== assignmentId
          ? assignment
          : {
              ...assignment,
              packages: assignment.packages.map((packageItem) =>
                packageItem.id === targetPackage.id
                  ? { ...packageItem, verified: true }
                  : packageItem
              ),
            }
      ),
    }));

    return targetPackage.code;
  },

  verifyPackageQrToken: async (assignmentId, qrToken, purpose = 'PICKUP') => {
    const authToken = getToken();
    if (!authToken) return null;

    const verified = await deliveryService.verifyPackageQr(qrToken, purpose, authToken);
    if (verified.verified) {
      await get().hydrateDeliveryWorkspace(authToken);
      return verified.packageCode;
    }
    return null;
  },

  completeActiveDelivery: async (assignmentId, handoverQrToken) => {
    const token = getToken();
    if (!appEnv.useMockData && token) {
      await deliveryService.completeDelivery(assignmentId, handoverQrToken, token);
      await get().hydrateDeliveryWorkspace(token);
      return;
    }

    set((state) => {
      const completedAssignment = state.assignments.find(
        (assignment) => assignment.id === assignmentId
      );
      const payoutAmount = completedAssignment?.payoutAmount ?? 64;
      return {
        todayDeliveries: state.todayDeliveries + 1,
        completedOrders: state.completedOrders + 1,
        todayEarnings: state.todayEarnings + payoutAmount,
        availableBalance: state.availableBalance + payoutAmount,
        assignments: state.assignments.map((assignment) =>
          assignment.id === assignmentId ? { ...assignment, status: 'completed' } : assignment
        ),
        payouts: completedAssignment
          ? [
              {
                id: `dp-${Date.now()}`,
                title: `Order ${completedAssignment.orderNumber} • ${completedAssignment.pickupShopName}`,
                subtitle: `${completedAssignment.totalDistanceKm} km • Delivered just now`,
                amount: payoutAmount,
              },
              ...state.payouts,
            ]
          : state.payouts,
      };
    });
  },

  withdrawPayout: () => {
    const amount = get().availableBalance;
    if (amount <= 0) return;

    set((state) => ({
      availableBalance: 0,
      payouts: [
        {
          id: `dp-${Date.now()}`,
          title: 'Bank Payout • SBI ••7104',
          subtitle: 'Just now • Requested',
          amount: -amount,
        },
        ...state.payouts,
      ],
    }));

    const token = getToken();
    if (!appEnv.useMockData && token) {
      deliveryService.withdrawPayout(token).catch(() => {});
    }
  },
}));
