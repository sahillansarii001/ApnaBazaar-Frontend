import { create } from 'zustand';
import {
  deliveryAssignmentsSeed,
  deliveryPayoutsSeed,
  deliveryWeeklyTrendSeed,
} from '@/mocks/deliverySeed';
import type { DeliveryAssignment, DeliveryPayoutEntry } from '@/types/domain';

interface DeliveryState {
  isOnline: boolean;
  todayDeliveries: number;
  todayEarnings: number;
  completedOrders: number;
  availableBalance: number;
  assignments: DeliveryAssignment[];
  weeklyTrend: typeof deliveryWeeklyTrendSeed;
  payouts: DeliveryPayoutEntry[];
  toggleOnline: () => void;
  acceptAssignment: (assignmentId: string) => void;
  rejectAssignment: (assignmentId: string) => void;
  verifyPackageByCode: (assignmentId: string, packageCode?: string) => string | null;
  completeActiveDelivery: (assignmentId: string) => void;
  withdrawPayout: () => void;
}

export const useDeliveryStore = create<DeliveryState>((set, get) => ({
  isOnline: true,
  todayDeliveries: 12,
  todayEarnings: 685,
  completedOrders: 11,
  availableBalance: 4820,
  assignments: deliveryAssignmentsSeed,
  weeklyTrend: deliveryWeeklyTrendSeed,
  payouts: deliveryPayoutsSeed,

  toggleOnline: () => set((state) => ({ isOnline: !state.isOnline })),

  acceptAssignment: (assignmentId) =>
    set((state) => ({
      assignments: state.assignments.map((job) => {
        if (job.id === assignmentId) {
          return { ...job, status: 'active', tagLabel: 'Heading to Shop' };
        }
        return job;
      }),
    })),

  rejectAssignment: (assignmentId) =>
    set((state) => ({
      assignments: state.assignments.filter((job) => job.id !== assignmentId),
    })),

  verifyPackageByCode: (assignmentId, packageCode) => {
    const job = get().assignments.find((item) => item.id === assignmentId);
    if (!job) return null;

    const targetPackage = packageCode
      ? job.packages.find((pkg) => pkg.code.toLowerCase() === packageCode.toLowerCase())
      : job.packages.find((pkg) => !pkg.verified);

    if (!targetPackage) return null;

    set((state) => ({
      assignments: state.assignments.map((item) =>
        item.id !== assignmentId
          ? item
          : {
              ...item,
              packages: item.packages.map((pkg) =>
                pkg.id === targetPackage.id ? { ...pkg, verified: true } : pkg
              ),
            }
      ),
    }));

    return targetPackage.code;
  },

  completeActiveDelivery: (assignmentId) =>
    set((state) => {
      const target = state.assignments.find((item) => item.id === assignmentId);
      const payout = target?.payoutAmount ?? 64;
      return {
        todayDeliveries: state.todayDeliveries + 1,
        completedOrders: state.completedOrders + 1,
        todayEarnings: state.todayEarnings + payout,
        availableBalance: state.availableBalance + payout,
        assignments: state.assignments.map((item) =>
          item.id === assignmentId ? { ...item, status: 'completed' } : item
        ),
        payouts: target
          ? [
              {
                id: `dp-${Date.now()}`,
                title: `Order ${target.orderNumber} • ${target.pickupShopName}`,
                subtitle: `${target.totalDistanceKm} km • Delivered just now`,
                amount: payout,
              },
              ...state.payouts,
            ]
          : state.payouts,
      };
    }),

  withdrawPayout: () =>
    set((state) => {
      if (state.availableBalance <= 0) return state;
      const amount = state.availableBalance;
      return {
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
      };
    }),
}));
