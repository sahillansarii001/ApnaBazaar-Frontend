import { create } from 'zustand';
import { appEnv } from '@/constants/env';
import { authService } from '@/services/authService';
import {
  connectRealtimeSocket,
  disconnectRealtimeSocket,
} from '@/services/socketClient';
import type { RegisterRequest } from '@/types/api';
import type { UserRole, UserSession } from '@/types/domain';

interface SessionState {
  session: UserSession | null;
  selectedAddress: {
    buildingName: string;
    flatDetail: string;
  };
  isAuthenticating: boolean;
  authError: string | null;
  clearAuthError: () => void;
  loginWithCredentials: (params: {
    phone: string;
    password: string;
    role: UserRole;
  }) => Promise<UserSession>;
  registerAccount: (payload: RegisterRequest) => Promise<UserSession>;
  switchRole: (role: UserRole, customName?: string, phone?: string) => void;
  setDeliveryAddress: (buildingName: string, flatDetail: string) => void;
  signOut: () => void;
}

export const ROLE_DEMO_PHONES: Record<UserRole, string> = {
  customer: '9845012345',
  vendor: '9845122334',
  delivery: '9880477610',
  'super-admin': '8041200100',
  'building-admin': '9845511102',
};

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

export const useSessionStore = create<SessionState>((set, get) => ({
  session: null,
  selectedAddress: {
    buildingName: 'Green Park Residency',
    flatDetail: 'Flat 402, Indiranagar, Bengaluru',
  },
  isAuthenticating: false,
  authError: null,

  clearAuthError: () => set({ authError: null }),

  loginWithCredentials: async ({ phone, password, role }) => {
    set({ isAuthenticating: true, authError: null });
    try {
      if (appEnv.useMockData) {
        const template = DEFAULT_ROLE_PROFILE[role];
        const mockSession: UserSession = {
          ...template,
          role,
          phone: phone.trim() ? `+91 ${phone.trim()}` : template.phone,
          token: `mock-${role}-token`,
        };
        set({ session: mockSession, isAuthenticating: false });
        return mockSession;
      }

      const session = await authService.login({ phone, password, role });
      connectRealtimeSocket(session.token);
      set({
        session,
        selectedAddress: {
          buildingName: session.buildingName,
          flatDetail: session.flatLabel,
        },
        isAuthenticating: false,
        authError: null,
      });
      return session;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to sign in. Check credentials.';
      set({ isAuthenticating: false, authError: message });
      throw error;
    }
  },

  registerAccount: async (payload) => {
    set({ isAuthenticating: true, authError: null });
    try {
      if (appEnv.useMockData) {
        const template = DEFAULT_ROLE_PROFILE[payload.role];
        const mockSession: UserSession = {
          ...template,
          role: payload.role,
          fullName: payload.fullName.trim(),
          phone: `+91 ${payload.phone.trim()}`,
          buildingName: payload.buildingName ?? template.buildingName,
          token: `mock-${payload.role}-token`,
        };
        set({
          session: mockSession,
          selectedAddress: {
            buildingName: mockSession.buildingName,
            flatDetail: 'Flat 402, Indiranagar, Bengaluru',
          },
          isAuthenticating: false,
        });
        return mockSession;
      }

      const session = await authService.register(payload);
      connectRealtimeSocket(session.token);
      set({
        session,
        selectedAddress: {
          buildingName: session.buildingName,
          flatDetail: session.flatLabel,
        },
        isAuthenticating: false,
      });
      return session;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to register account.';
      set({ isAuthenticating: false, authError: message });
      throw error;
    }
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
      authError: null,
    });
  },

  setDeliveryAddress: (buildingName, flatDetail) =>
    set((state) => ({
      selectedAddress: { buildingName, flatDetail },
      session: state.session
        ? { ...state.session, buildingName, flatLabel: flatDetail }
        : state.session,
    })),

  signOut: () => {
    const token = get().session?.token;
    disconnectRealtimeSocket();
    if (!appEnv.useMockData && token) {
      void authService.logout(token);
    }
    set({ session: null, authError: null });
  },
}));
