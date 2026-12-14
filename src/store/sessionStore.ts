import type { Href } from 'expo-router';
import { Platform } from 'react-native';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { appEnv } from '@/constants/env';
import { authService } from '@/services/authService';
import {
  connectRealtimeSocket,
  disconnectRealtimeSocket,
} from '@/services/socketClient';
import type { RegisterRequest } from '@/types/api';
import type { UserRole, UserSession } from '@/types/domain';

export interface PendingAuthAction {
  redirectRoute: Href;
  reason?: string;
  autoOpenCheckout?: boolean;
}

interface SessionState {
  session: UserSession | null;
  pendingAuthAction: PendingAuthAction | null;
  selectedAddress: {
    buildingName: string;
    flatDetail: string;
  };
  isAuthenticating: boolean;
  authError: string | null;
  clearAuthError: () => void;
  requestSignInForAction: (action: PendingAuthAction) => void;
  clearPendingAuthAction: () => void;
  loginWithCredentials: (params: {
    identifier: string;
    password: string;
    role?: UserRole;
  }) => Promise<UserSession>;
  registerAccount: (payload: RegisterRequest) => Promise<UserSession>;
  setDeliveryAddress: (buildingName: string, flatDetail: string) => void;
  signOut: () => void;
}

function resolveMockRoleFromIdentifier(identifier: string): UserRole {
  const normalized = identifier.trim().toLowerCase();
  const digits = normalized.replace(/\D/g, '').slice(-10);
  if (digits === '9845122334' || normalized.includes('vendor')) return 'vendor';
  if (digits === '9880477610' || normalized.includes('delivery') || normalized.includes('vikram')) {
    return 'delivery';
  }
  if (digits === '8041200100' || normalized.includes('superadmin')) return 'super-admin';
  if (digits === '9845511102' || normalized.includes('buildingadmin')) return 'building-admin';
  return 'customer';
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

const crossPlatformStorage = {
  getItem: (name: string): string | null => {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      try {
        return localStorage.getItem(name);
      } catch {
        return null;
      }
    }
    return null;
  },
  setItem: (name: string, value: string): void => {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      try {
        localStorage.setItem(name, value);
      } catch {}
    }
  },
  removeItem: (name: string): void => {
    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      try {
        localStorage.removeItem(name);
      } catch {}
    }
  },
};

export const useSessionStore = create<SessionState>()(
  persist(
    (set, get) => ({
      session: null,
      pendingAuthAction: null,
      selectedAddress: {
        buildingName: 'Green Park Residency',
        flatDetail: 'Flat 402, Indiranagar, Bengaluru',
      },
      isAuthenticating: false,
      authError: null,

      clearAuthError: () => set({ authError: null }),
      requestSignInForAction: (action) => set({ pendingAuthAction: action, authError: null }),
      clearPendingAuthAction: () => set({ pendingAuthAction: null }),

      loginWithCredentials: async ({ identifier, password, role }) => {
        set({ isAuthenticating: true, authError: null });
        const trimmed = identifier.trim();
        try {
          if (appEnv.useMockData) {
            const inferredRole = role ?? resolveMockRoleFromIdentifier(trimmed);
            const template = DEFAULT_ROLE_PROFILE[inferredRole];
            const mockSession: UserSession = {
              ...template,
              role: inferredRole,
              phone: !trimmed.includes('@') && trimmed ? `+91 ${trimmed}` : template.phone,
              email: trimmed.includes('@') ? trimmed : template.email,
              token: `mock-${inferredRole}-token`,
            };
            set({ session: mockSession, isAuthenticating: false });
            return mockSession;
          }

          const session = await authService.login({
            identifier: trimmed,
            password,
            ...(role ? { role } : {}),
          });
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
        set({ session: null, pendingAuthAction: null, authError: null });
      },
    }),
    {
      name: 'apnabazaar-session-storage',
      storage: createJSONStorage(() => crossPlatformStorage),
      partialize: (state) => ({
        session: state.session,
        selectedAddress: state.selectedAddress,
      }),
      onRehydrateStorage: () => (state) => {
        if (state?.session?.token) {
          connectRealtimeSocket(state.session.token);
        }
      },
    }
  )
);
