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
      assignments: state.assignments.map((assignment) =>
        assignment.id === assignmentId
          ? { ...assignment, status: 'active', tagLabel: 'Heading to Shop' }
          : assignment
      ),
    })),

  rejectAssignment: (assignmentId) =>
    set((state) => ({
      assignments: state.assignments.filter((assignment) => assignment.id !== assignmentId),
    })),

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

  completeActiveDelivery: (assignmentId) =>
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
