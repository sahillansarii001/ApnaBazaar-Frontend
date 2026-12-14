import type {
  BuildingAnnouncement,
  BuildingFloor,
  CoordinationWindow,
  ResidentRequest,
} from '@/types/domain';

export const buildingFloorsSeed: BuildingFloor[] = [];

export const residentRequestsSeed: ResidentRequest[] = [];

export const coordinationWindowsSeed: CoordinationWindow[] = [];

export const floorDeliveryOverviewSeed: { flatNumber: string; status: 'Out for Delivery' | 'Delivered' | 'Pending' }[] = [];

export const announcementsSeed: BuildingAnnouncement[] = [];
