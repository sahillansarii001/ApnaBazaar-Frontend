import type { Href } from 'expo-router';
import { Platform } from 'react-native';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { appEnv } from '@/constants/env';
import { isPartnerApprovalPending } from '@/constants/roleRoutes';
import { authService } from '@/services/authService';
import { customerService } from '@/services/customerService';
import {
  connectRealtimeSocket,
  disconnectRealtimeSocket,
} from '@/services/socketClient';
import type {
  CreateCustomerAddressRequest,
  RegisterRequest,
  UpdateMyProfileRequest,
} from '@/types/api';
import type { CustomerSavedAddress, UserRole, UserSession } from '@/types/domain';

export interface PendingAuthAction {
  redirectRoute: Href;
  reason?: string;
  autoOpenCheckout?: boolean;
}

interface SessionState {
  session: UserSession | null;
  pendingAuthAction: PendingAuthAction | null;
  savedAddresses: CustomerSavedAddress[];
  selectedAddress: {
    buildingName: string;
    flatDetail: string;
    hasSavedAddress: boolean;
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
  refreshSession: () => Promise<UserSession | null>;
  updateMyProfile: (payload: UpdateMyProfileRequest) => Promise<UserSession>;
  loadSavedAddresses: () => Promise<CustomerSavedAddress[]>;
  saveCustomerAddress: (
    payload: Omit<CreateCustomerAddressRequest, 'name' | 'phoneNumber'>
  ) => Promise<CustomerSavedAddress | null>;
  selectSavedAddress: (address: CustomerSavedAddress) => Promise<void>;
  setDeliveryAddress: (
    buildingName: string,
    flatDetail: string,
    hasSavedAddress?: boolean
  ) => void;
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
    approvalStatus: 'APPROVED',
    fullName: 'Sharma Grocery',
    phone: '+91 98451 22334',
    buildingName: '12th Main Rd, HAL 2nd Stage',
    flatLabel: 'Indiranagar, Bengaluru',
    addressLine: 'Shop 4, 12th Main Rd, HAL 2nd Stage, Indiranagar',
  },
  delivery: {
    id: 'usr-delivery-1',
    approvalStatus: 'APPROVED',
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
      savedAddresses: [],
      selectedAddress: {
        buildingName: 'Green Park Residency',
        flatDetail: 'Flat 402, Indiranagar, Bengaluru',
        hasSavedAddress: false,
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
          if (!isPartnerApprovalPending(session)) {
            connectRealtimeSocket(session.token);
          } else {
            disconnectRealtimeSocket();
          }
          const hasSavedAddress = session.hasSavedAddress ?? true;
          set({
            session,
            selectedAddress: {
              buildingName: session.buildingName,
              flatDetail: session.flatLabel,
              hasSavedAddress,
            },
            isAuthenticating: false,
            authError: null,
          });
          if (session.role === 'customer') {
            void get().loadSavedAddresses();
          }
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
        const displayFullName =
          payload.fullName?.trim() ||
          [payload.firstName?.trim(), payload.lastName?.trim()].filter(Boolean).join(' ');
        try {
          if (appEnv.useMockData) {
            const template = DEFAULT_ROLE_PROFILE[payload.role];
            const hasAddress = Boolean(payload.address || payload.shopName || payload.buildingName);
            const resolvedBuilding =
              payload.address?.buildingName ??
              payload.shopName ??
              payload.buildingName ??
              (hasAddress ? template.buildingName : 'Add Delivery Address');
            const resolvedFlatLabel = payload.address
              ? [payload.address.flatNumber, payload.address.area, payload.address.city]
                  .filter((part) => Boolean(part && part.trim()))
                  .join(', ')
              : hasAddress
                ? 'Flat 402, Indiranagar, Bengaluru'
                : 'Tap to add flat & building before checkout';

            const mockSession: UserSession = {
              ...template,
              role: payload.role,
              ...(payload.role === 'vendor' || payload.role === 'delivery'
                ? { approvalStatus: 'PENDING' as const }
                : {}),
              fullName: displayFullName || template.fullName,
              firstName: payload.firstName,
              lastName: payload.lastName,
              email: payload.email ?? template.email,
              phone: `+91 ${payload.phone.trim()}`,
              buildingName: payload.zone?.trim() || resolvedBuilding,
              flatLabel: resolvedFlatLabel,
              ...(payload.zone?.trim() ? { zone: payload.zone.trim() } : {}),
              ...(payload.vehicleType ? { vehicleType: payload.vehicleType } : {}),
              ...(payload.vehicleNumber ? { vehicleNumber: payload.vehicleNumber } : {}),
              hasSavedAddress: hasAddress,
              token: `mock-${payload.role}-token`,
            };
            set({
              session: mockSession,
              selectedAddress: {
                buildingName: mockSession.buildingName,
                flatDetail: mockSession.flatLabel,
                hasSavedAddress: hasAddress,
              },
              isAuthenticating: false,
            });
            return mockSession;
          }

          const session = await authService.register(payload);
          if (!isPartnerApprovalPending(session)) {
            connectRealtimeSocket(session.token);
          } else {
            disconnectRealtimeSocket();
          }
          const hasSavedAddress = session.hasSavedAddress ?? Boolean(payload.address);
          set({
            session,
            selectedAddress: {
              buildingName: session.buildingName,
              flatDetail: session.flatLabel,
              hasSavedAddress,
            },
            isAuthenticating: false,
          });
          if (session.role === 'customer') {
            void get().loadSavedAddresses();
          }
          return session;
        } catch (error) {
          const message =
            error instanceof Error ? error.message : 'Unable to register account.';
          set({ isAuthenticating: false, authError: message });
          throw error;
        }
      },

      refreshSession: async () => {
        const currentSession = get().session;
        if (!currentSession) return null;
        if (appEnv.useMockData) {
          return currentSession;
        }
        const refreshed = await authService.fetchSession(currentSession.token);
        if (!isPartnerApprovalPending(refreshed)) {
          connectRealtimeSocket(refreshed.token);
        } else {
          disconnectRealtimeSocket();
        }
        set({
          session: refreshed,
          selectedAddress: {
            buildingName: refreshed.buildingName,
            flatDetail: refreshed.flatLabel,
            hasSavedAddress: refreshed.hasSavedAddress ?? true,
          },
        });
        return refreshed;
      },

      updateMyProfile: async (payload) => {
        const currentSession = get().session;
        if (!currentSession) {
          throw new Error('Please sign in to edit your profile');
        }

        if (appEnv.useMockData) {
          const nextFirst = payload.firstName?.trim() ?? currentSession.firstName ?? '';
          const nextLast = payload.lastName?.trim() ?? currentSession.lastName ?? '';
          const nextFullName =
            payload.fullName?.trim() ||
            [nextFirst, nextLast].filter(Boolean).join(' ').trim() ||
            currentSession.fullName;
          const updated: UserSession = {
            ...currentSession,
            firstName: nextFirst || undefined,
            lastName: nextLast,
            fullName: nextFullName,
            phone: payload.phone?.trim() || currentSession.phone,
            email: payload.email !== undefined ? payload.email.trim() || null : currentSession.email,
            avatarUrl:
              payload.avatarUrl === null || payload.avatarUrl === ''
                ? null
                : payload.avatarUrl ?? currentSession.avatarUrl,
            zone: payload.zone?.trim() || currentSession.zone,
            shopName: payload.shopName?.trim() || currentSession.shopName,
            vehicleType: payload.vehicleType?.trim() || currentSession.vehicleType,
            vehicleNumber:
              payload.vehicleNumber !== undefined
                ? payload.vehicleNumber.trim()
                : currentSession.vehicleNumber,
            designation: payload.designation?.trim() || currentSession.designation,
          };
          set({ session: updated });
          return updated;
        }

        const updated = await authService.updateMyProfile(payload, currentSession.token);
        set({
          session: updated,
          ...(updated.role === 'customer'
            ? {
                selectedAddress: {
                  buildingName: updated.buildingName,
                  flatDetail: updated.flatLabel,
                  hasSavedAddress: updated.hasSavedAddress ?? get().selectedAddress.hasSavedAddress,
                },
              }
            : {}),
        });
        return updated;
      },

      loadSavedAddresses: async () => {
        const currentSession = get().session;
        if (!currentSession || currentSession.role !== 'customer' || appEnv.useMockData) {
          return get().savedAddresses;
        }
        try {
          const addresses = await customerService.fetchAddresses(currentSession.token);
          const primary = addresses.find((a) => a.isDefault) ?? addresses[0];
          set((state) => ({
            savedAddresses: addresses,
            selectedAddress: primary
              ? {
                  buildingName: primary.buildingName,
                  flatDetail: `${primary.flatNumber}, ${primary.area}, ${primary.city}`,
                  hasSavedAddress: true,
                }
              : {
                  buildingName: 'Add Delivery Address',
                  flatDetail: 'Tap to add flat & building before checkout',
                  hasSavedAddress: false,
                },
            session: state.session
              ? {
                  ...state.session,
                  hasSavedAddress: Boolean(primary),
                  ...(primary
                    ? {
                        buildingName: primary.buildingName,
                        flatLabel: `${primary.flatNumber}, ${primary.area}, ${primary.city}`,
                      }
                    : {}),
                }
              : state.session,
          }));
          return addresses;
        } catch {
          return get().savedAddresses;
        }
      },

      saveCustomerAddress: async (addressInput) => {
        const currentSession = get().session;
        const flatDetail = `${addressInput.flatNumber}, ${addressInput.area}, ${addressInput.city}`;
        if (!currentSession || appEnv.useMockData) {
          const localAddress: CustomerSavedAddress = {
            _id: `local-addr-${Date.now()}`,
            label: addressInput.label,
            name: currentSession?.fullName ?? 'Neighbour',
            phoneNumber: currentSession?.phone ?? '+91 98450 12345',
            buildingName: addressInput.buildingName,
            flatNumber: addressInput.flatNumber,
            street: addressInput.street,
            area: addressInput.area,
            city: addressInput.city,
            state: addressInput.state ?? 'Karnataka',
            pinCode: addressInput.pinCode,
            latitude: addressInput.latitude,
            longitude: addressInput.longitude,
            deliveryInstructions: addressInput.deliveryInstructions,
            isDefault: true,
          };
          set((state) => ({
            savedAddresses: [
              localAddress,
              ...state.savedAddresses.map((entry) => ({ ...entry, isDefault: false })),
            ],
            selectedAddress: {
              buildingName: addressInput.buildingName,
              flatDetail,
              hasSavedAddress: true,
            },
            session: state.session
              ? {
                  ...state.session,
                  buildingName: addressInput.buildingName,
                  flatLabel: flatDetail,
                  hasSavedAddress: true,
                }
              : state.session,
          }));
          return localAddress;
        }

        const created = await customerService.createAddress(
          {
            ...addressInput,
            name: currentSession.fullName,
            phoneNumber: currentSession.phone,
            isDefault: true,
          },
          currentSession.token
        );
        set((state) => ({
          savedAddresses: [
            created,
            ...state.savedAddresses
              .filter((entry) => entry._id !== created._id)
              .map((entry) => ({ ...entry, isDefault: false })),
          ],
          selectedAddress: {
            buildingName: created.buildingName,
            flatDetail: `${created.flatNumber}, ${created.area}, ${created.city}`,
            hasSavedAddress: true,
          },
          session: state.session
            ? {
                ...state.session,
                buildingName: created.buildingName,
                flatLabel: `${created.flatNumber}, ${created.area}, ${created.city}`,
                hasSavedAddress: true,
              }
            : state.session,
        }));
        return created;
      },

      selectSavedAddress: async (address) => {
        const currentSession = get().session;
        const flatDetail = `${address.flatNumber}, ${address.area}, ${address.city}`;
        if (currentSession && !appEnv.useMockData && !address._id.startsWith('local-addr-')) {
          await customerService.setDefaultAddress(address._id, currentSession.token).catch(() => null);
        }
        set((state) => ({
          savedAddresses: state.savedAddresses.map((entry) => ({
            ...entry,
            isDefault: entry._id === address._id,
          })),
          selectedAddress: {
            buildingName: address.buildingName,
            flatDetail,
            hasSavedAddress: true,
          },
          session: state.session
            ? {
                ...state.session,
                buildingName: address.buildingName,
                flatLabel: flatDetail,
                hasSavedAddress: true,
              }
            : state.session,
        }));
      },

      setDeliveryAddress: (buildingName, flatDetail, hasSavedAddress = true) =>
        set((state) => ({
          selectedAddress: { buildingName, flatDetail, hasSavedAddress },
          session: state.session
            ? { ...state.session, buildingName, flatLabel: flatDetail, hasSavedAddress }
            : state.session,
        })),

      signOut: () => {
        const token = get().session?.token;
        disconnectRealtimeSocket();
        if (!appEnv.useMockData && token) {
          void authService.logout(token);
        }
        set({
          session: null,
          savedAddresses: [],
          selectedAddress: {
            buildingName: 'Green Park Residency',
            flatDetail: 'Flat 402, Indiranagar, Bengaluru',
            hasSavedAddress: false,
          },
          pendingAuthAction: null,
          authError: null,
        });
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
