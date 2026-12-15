import { create } from 'zustand';
import { appEnv } from '@/constants/env';
import {
  announcementsSeed,
  buildingFloorsSeed,
  coordinationWindowsSeed,
  floorDeliveryOverviewSeed,
  residentRequestsSeed,
} from '@/mocks/buildingAdminSeed';
import {
  type BuildingApprovalState,
  buildingAdminService,
} from '@/services/buildingAdminService';
import { useSessionStore } from '@/store/sessionStore';
import type {
  BuildingAnnouncement,
  BuildingFloor,
  BuildingIncomingDelivery,
  CoordinationWindow,
  ResidentRequest,
} from '@/types/domain';

interface BuildingAdminState {
  buildingName: string;
  societyFullName: string;
  address: string;
  imageUrl?: string;
  adminName: string;
  adminPhone: string;
  approvalStatus: BuildingApprovalState;
  totalFlatsCount: number;
  declaredFloorsCount: number;
  verifiedResidentsCount: number;
  floors: BuildingFloor[];
  residents: ResidentRequest[];
  windows: CoordinationWindow[];
  incomingDeliveries: BuildingIncomingDelivery[];
  floorDeliveries: typeof floorDeliveryOverviewSeed;
  announcements: BuildingAnnouncement[];
  isLoading: boolean;
  syncError: string | null;
  hydrateBuildingWorkspace: (token?: string) => Promise<void>;
  addFloor: (floorName: string) => void;
  addFlat: (
    floorId: string,
    flatNumber: string,
    residentName?: string,
    occupancyType?: 'Owner' | 'Renter' | 'Vacant',
    phone?: string
  ) => void;
  approveResident: (residentId: string) => void;
  rejectResident: (residentId: string) => void;
  toggleWindowActive: (windowId: string) => void;
  createAnnouncement: (
    category: BuildingAnnouncement['category'],
    title: string,
    body: string
  ) => void;
  updateAnnouncement: (id: string, title: string, body: string) => void;
  deleteAnnouncement: (id: string) => void;
  updateBuildingProfile: (buildingName: string, address: string) => void;
}

function getToken(): string | undefined {
  return useSessionStore.getState().session?.token;
}

export const useBuildingAdminStore = create<BuildingAdminState>((set) => ({
  buildingName: 'Green Heights',
  societyFullName: 'Green Heights Cooperative Society',
  address: '100 Feet Road, Indiranagar, Bengaluru 560038',
  imageUrl: undefined,
  adminName: 'Ramesh Kulkarni',
  adminPhone: '+91 98455 ••102',
  approvalStatus: 'APPROVED',
  totalFlatsCount: 48,
  declaredFloorsCount: appEnv.useMockData ? buildingFloorsSeed.length : 0,
  verifiedResidentsCount: 41,
  floors: appEnv.useMockData ? buildingFloorsSeed : [],
  residents: appEnv.useMockData ? residentRequestsSeed : [],
  windows: appEnv.useMockData ? coordinationWindowsSeed : [],
  incomingDeliveries: [],
  floorDeliveries: appEnv.useMockData ? floorDeliveryOverviewSeed : [],
  announcements: appEnv.useMockData ? announcementsSeed : [],
  isLoading: false,
  syncError: null,

  hydrateBuildingWorkspace: async (explicitToken) => {
    const token = explicitToken ?? getToken();
    set({ isLoading: true, syncError: null });
    try {
      const snapshot = await buildingAdminService.fetchBuildingState(token);
      set({
        buildingName: snapshot.buildingName ?? 'Green Heights',
        societyFullName: snapshot.societyFullName ?? 'Green Heights Cooperative Society',
        address: snapshot.address ?? '100 Feet Road, Indiranagar, Bengaluru 560038',
        imageUrl: snapshot.imageUrl,
        adminName: snapshot.adminName ?? 'Ramesh Kulkarni',
        approvalStatus: snapshot.approvalStatus ?? 'APPROVED',
        totalFlatsCount: snapshot.totalFlatsCount ?? snapshot.floors.flatMap((f) => f.flats).length,
        declaredFloorsCount: snapshot.declaredFloorsCount ?? snapshot.floors.length,
        verifiedResidentsCount:
          snapshot.verifiedResidentsCount ??
          snapshot.residents.filter((r) => r.status === 'verified').length,
        floors: snapshot.floors,
        residents: snapshot.residents,
        windows: snapshot.windows,
        incomingDeliveries: snapshot.incomingDeliveries ?? [],
        floorDeliveries: snapshot.floorDeliveries,
        announcements: snapshot.announcements,
        isLoading: false,
      });
    } catch (error) {
      set({
        isLoading: false,
        syncError: error instanceof Error ? error.message : 'Unable to sync building state',
      });
    }
  },

  addFloor: (floorName) => {
    const token = getToken();
    set((state) => ({
      floors: [
        ...state.floors,
        { id: `floor-${Date.now()}`, name: floorName.trim(), flats: [] },
      ],
    }));
    if (!appEnv.useMockData && token) {
      buildingAdminService
        .addFloor(floorName, token)
        .then(() => useBuildingAdminStore.getState().hydrateBuildingWorkspace(token))
        .catch(() => {});
    }
  },

  addFlat: (floorId, flatNumber, residentName, occupancyType = 'Vacant', phone) => {
    const token = getToken();
    const isOccupied = occupancyType === 'Owner' || occupancyType === 'Renter';
    const finalResidentName = isOccupied && residentName ? `${residentName.trim()} (${occupancyType})` : 'Unassigned';
    const formattedPhone = phone?.trim() ? `+91 ${phone.trim().replace(/\D/g, '').slice(-10)}` : '';
    const occupancyText = isOccupied && residentName
      ? `${residentName.trim()} • ${occupancyType === 'Owner' ? 'Owner' : 'Renter'}${formattedPhone ? ` • ${formattedPhone}` : ''}`
      : 'No resident assigned';
    const status = isOccupied ? 'Verified' : 'Vacant';

    set((state) => ({
      floors: state.floors.map((floor) =>
        floor.id !== floorId
          ? floor
          : {
              ...floor,
              flats: [
                ...floor.flats,
                {
                  id: `flat-${Date.now()}`,
                  flatNumber: flatNumber.trim(),
                  residentName: finalResidentName,
                  occupancyText,
                  status,
                },
              ],
            }
      ),
      totalFlatsCount: state.totalFlatsCount + 1,
      verifiedResidentsCount: isOccupied ? state.verifiedResidentsCount + 1 : state.verifiedResidentsCount,
    }));
    if (!appEnv.useMockData && token) {
      buildingAdminService
        .addFlat(floorId, { flatNumber, residentName, occupancyType, phone }, token)
        .then(() => useBuildingAdminStore.getState().hydrateBuildingWorkspace(token))
        .catch(() => {});
    }
  },

  approveResident: (residentId) => {
    const token = getToken();
    set((state) => ({
      residents: state.residents.map((resident) =>
        resident.id === residentId ? { ...resident, status: 'verified' } : resident
      ),
    }));
    if (!appEnv.useMockData && token) {
      buildingAdminService.reviewResident(residentId, 'APPROVED', token).catch(() => {});
    }
  },

  rejectResident: (residentId) => {
    const token = getToken();
    set((state) => ({
      residents: state.residents.map((resident) =>
        resident.id === residentId ? { ...resident, status: 'rejected' } : resident
      ),
    }));
    if (!appEnv.useMockData && token) {
      buildingAdminService.reviewResident(residentId, 'REJECTED', token).catch(() => {});
    }
  },

  toggleWindowActive: (windowId) => {
    const token = getToken();
    set((state) => ({
      windows: state.windows.map((deliveryWindow) =>
        deliveryWindow.id === windowId
          ? {
              ...deliveryWindow,
              status: deliveryWindow.status === 'Active' ? 'Open' : 'Active',
            }
          : deliveryWindow
      ),
    }));
    if (!appEnv.useMockData && token) {
      buildingAdminService.toggleWindow(windowId, token).catch(() => {});
    }
  },

  createAnnouncement: (category, title, body) => {
    const token = getToken();
    if (!appEnv.useMockData && token) {
      buildingAdminService
        .publishAnnouncement({ category, title, body }, token)
        .then((created) => {
          set((state) => ({ announcements: [created, ...state.announcements] }));
        })
        .catch(() => {});
      return;
    }

    set((state) => ({
      announcements: [
        {
          id: `ann-${Date.now()}`,
          category,
          timestampLabel: 'Just now',
          title: title.trim(),
          body: body.trim(),
          recipientCount: 41,
        },
        ...state.announcements,
      ],
    }));
  },

  updateAnnouncement: (id, title, body) => {
    const token = getToken();
    set((state) => ({
      announcements: state.announcements.map((announcement) =>
        announcement.id === id
          ? { ...announcement, title: title.trim(), body: body.trim() }
          : announcement
      ),
    }));
    if (!appEnv.useMockData && token) {
      buildingAdminService
        .updateAnnouncement(id, { title: title.trim(), body: body.trim() }, token)
        .catch(() => {});
    }
  },

  deleteAnnouncement: (id) => {
    const token = getToken();
    set((state) => ({
      announcements: state.announcements.filter((announcement) => announcement.id !== id),
    }));
    if (!appEnv.useMockData && token) {
      buildingAdminService.deleteAnnouncement(id, token).catch(() => {});
    }
  },

  updateBuildingProfile: (buildingName, address) => {
    const token = getToken();
    set({ buildingName: buildingName.trim(), address: address.trim() });
    if (!appEnv.useMockData && token) {
      buildingAdminService
        .updateBuildingProfile({ buildingName, address }, token)
        .catch(() => {});
    }
  },
}));
