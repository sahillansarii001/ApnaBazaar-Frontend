import { create } from 'zustand';
import type { UserRole, UserSession } from '@/types/domain';

interface SessionState {
  session: UserSession | null;
  selectedAddress: {
    buildingName: string;
    flatDetail: string;
  };
  switchRole: (role: UserRole, customName?: string, phone?: string) => void;
  setDeliveryAddress: (buildingName: string, flatDetail: string) => void;
  signOut: () => void;
}

const DEFAULT_ROLE_PROFILE: Record<UserRole, Omit<UserSession, 'role' | 'token'>> = {
  customer: {
    id: 'usr-customer-1',
    fullName: 'Sahil Verma',
    phone: '+91 98450 12345',
    buildingName: 'Green Park Residency',
    flatLabel: 'Flat 402, Indiranagar, Bengaluru',
    addressLine: '4th Floor, Tower B • 100 Feet Road, Indiranagar, Bengaluru 560038',
  },
  vendor: {
    id: 'usr-vendor-1',
    fullName: 'Sharma Grocery',
    phone: '+91 98451 22334',
    buildingName: '12th Main Rd, HAL 2nd Stage',
    flatLabel: 'Indiranagar, Bengaluru',
    addressLine: 'Shop 4, 12th Main Rd, HAL 2nd Stage, Indiranagar',
  },
  delivery: {
    id: 'usr-delivery-1',
    fullName: 'Vikram Singh',
    phone: '+91 98804 77610',
    buildingName: 'Indiranagar Zone',
    flatLabel: 'Partner ID • DEL-409',
    addressLine: 'HAL 2nd Stage, Indiranagar, Bengaluru',
  },
  'super-admin': {
    id: 'usr-superadmin-1',
    fullName: 'Admin',
    phone: '+91 80412 00100',
    buildingName: 'Apna बाजार HQ',
    flatLabel: 'Bengaluru Operations',
    addressLine: 'Central Operations Control',
  },
  'building-admin': {
    id: 'usr-building-1',
    fullName: 'Ramesh Kulkarni',
    phone: '+91 98455 11102',
    buildingName: 'Green Heights Society',
    flatLabel: '100 Feet Road, Indiranagar',
    addressLine: '100 Feet Road, Indiranagar, Bengaluru 560038',
  },
};

export const useSessionStore = create<SessionState>((set) => ({
  session: null,
  selectedAddress: {
    buildingName: 'Green Park Residency',
    flatDetail: 'Flat 402, Indiranagar, Bengaluru',
  },
  switchRole: (role, customName, phone) => {
    const template = DEFAULT_ROLE_PROFILE[role];
    set({
      session: {
        ...template,
        role,
        fullName: customName?.trim() || template.fullName,
        phone: phone?.trim() || template.phone,
        token: `mock-${role}-token`,
      },
    });
  },
  setDeliveryAddress: (buildingName, flatDetail) =>
    set((state) => ({
      selectedAddress: { buildingName, flatDetail },
      session: state.session
        ? { ...state.session, buildingName, flatLabel: flatDetail }
        : state.session,
    })),
  signOut: () => set({ session: null }),
}));
