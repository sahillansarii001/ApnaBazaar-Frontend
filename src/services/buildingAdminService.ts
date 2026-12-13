import { appEnv } from '@/constants/env';
import {
  announcementsSeed,
  buildingFloorsSeed,
  coordinationWindowsSeed,
  floorDeliveryOverviewSeed,
  residentRequestsSeed,
} from '@/mocks/buildingAdminSeed';
import { requestJson } from '@/services/apiClient';
import type { ApiResponse, CreateAnnouncementRequest } from '@/types/api';
import type {
  BuildingAnnouncement,
  BuildingFloor,
  CoordinationWindow,
  ResidentRequest,
} from '@/types/domain';

export interface BuildingAdminSnapshot {
  floors: BuildingFloor[];
  residents: ResidentRequest[];
  windows: CoordinationWindow[];
  floorDeliveries: typeof floorDeliveryOverviewSeed;
  announcements: BuildingAnnouncement[];
}

export const buildingAdminService = {
  async fetchBuildingState(): Promise<BuildingAdminSnapshot> {
    if (appEnv.useMockData) {
      return {
        floors: buildingFloorsSeed,
        residents: residentRequestsSeed,
        windows: coordinationWindowsSeed,
        floorDeliveries: floorDeliveryOverviewSeed,
        announcements: announcementsSeed,
      };
    }
    const apiResponse = await requestJson<ApiResponse<BuildingAdminSnapshot>>('/building-admin/dashboard');
    return apiResponse.data;
  },

  async publishAnnouncement(
    payload: CreateAnnouncementRequest,
    token?: string
  ): Promise<BuildingAnnouncement> {
    if (appEnv.useMockData) {
      return {
        id: `ann-${Date.now()}`,
        category: payload.category,
        timestampLabel: 'Just now',
        title: payload.title,
        body: payload.body,
        recipientCount: 41,
      };
    }
    const apiResponse = await requestJson<ApiResponse<BuildingAnnouncement>>('/building-admin/announcements', {
      method: 'POST',
      body: payload,
      token,
    });
    return apiResponse.data;
  },
};
