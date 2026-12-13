import { create } from 'zustand';
import {
  announcementsSeed,
  buildingFloorsSeed,
  coordinationWindowsSeed,
  floorDeliveryOverviewSeed,
  residentRequestsSeed,
} from '@/mocks/buildingAdminSeed';
import type {
  BuildingAnnouncement,
  BuildingFloor,
  CoordinationWindow,
  ResidentRequest,
} from '@/types/domain';

interface BuildingAdminState {
  buildingName: string;
  societyFullName: string;
  address: string;
  adminName: string;
  adminPhone: string;
  floors: BuildingFloor[];
  residents: ResidentRequest[];
  windows: CoordinationWindow[];
  floorDeliveries: typeof floorDeliveryOverviewSeed;
  announcements: BuildingAnnouncement[];
  addFloor: (floorName: string) => void;
  addFlat: (floorId: string, flatNumber: string) => void;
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

export const useBuildingAdminStore = create<BuildingAdminState>((set) => ({
  buildingName: 'Green Heights',
  societyFullName: 'Green Heights Cooperative Society',
  address: '100 Feet Road, Indiranagar, Bengaluru 560038',
  adminName: 'Ramesh Kulkarni',
  adminPhone: '+91 98455 ••102',
  floors: buildingFloorsSeed,
  residents: residentRequestsSeed,
  windows: coordinationWindowsSeed,
  floorDeliveries: floorDeliveryOverviewSeed,
  announcements: announcementsSeed,

  addFloor: (floorName) =>
    set((state) => ({
      floors: [
        ...state.floors,
        {
          id: `floor-${Date.now()}`,
          name: floorName.trim(),
          flats: [],
        },
      ],
    })),

  addFlat: (floorId, flatNumber) =>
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
                  residentName: 'Unassigned',
                  occupancyText: 'No resident assigned',
                  status: 'Vacant',
                },
              ],
            }
      ),
    })),

  approveResident: (residentId) =>
    set((state) => ({
      residents: state.residents.map((resident) =>
        resident.id === residentId ? { ...resident, status: 'verified' } : resident
      ),
    })),

  rejectResident: (residentId) =>
    set((state) => ({
      residents: state.residents.map((resident) =>
        resident.id === residentId ? { ...resident, status: 'rejected' } : resident
      ),
    })),

  toggleWindowActive: (windowId) =>
    set((state) => ({
      windows: state.windows.map((deliveryWindow) =>
        deliveryWindow.id === windowId
          ? {
              ...deliveryWindow,
              status: deliveryWindow.status === 'Active' ? 'Open' : 'Active',
            }
          : deliveryWindow
      ),
    })),

  createAnnouncement: (category, title, body) =>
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
    })),

  updateAnnouncement: (id, title, body) =>
    set((state) => ({
      announcements: state.announcements.map((announcement) =>
        announcement.id === id
          ? { ...announcement, title: title.trim(), body: body.trim() }
          : announcement
      ),
    })),

  deleteAnnouncement: (id) =>
    set((state) => ({
      announcements: state.announcements.filter((announcement) => announcement.id !== id),
    })),

  updateBuildingProfile: (buildingName, address) =>
    set({
      buildingName: buildingName.trim(),
      address: address.trim(),
    }),
}));
