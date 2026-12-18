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
  BuildingBulkOrder,
  BuildingFloor,
  BuildingIncomingDelivery,
  CoordinationWindow,
  GroupDeal,
  ResidentRequest,
} from '@/types/domain';

export type BuildingApprovalState = 'PENDING' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';

export interface BuildingAdminSnapshot {
  buildingName?: string;
  societyFullName?: string;
  address?: string;
  imageUrl?: string;
  adminName?: string;
  approvalStatus?: BuildingApprovalState;
  totalFlatsCount?: number;
  declaredFloorsCount?: number;
  verifiedResidentsCount?: number;
  floors: BuildingFloor[];
  residents: ResidentRequest[];
  windows: CoordinationWindow[];
  incomingDeliveries?: BuildingIncomingDelivery[];
  floorDeliveries: typeof floorDeliveryOverviewSeed;
  announcements: BuildingAnnouncement[];
}

export const buildingAdminService = {
  async fetchBuildingState(token?: string): Promise<BuildingAdminSnapshot> {
    if (appEnv.useMockData) {
      return {
        buildingName: 'Green Heights',
        societyFullName: 'Green Heights Cooperative Society',
        address: '100 Feet Road, Indiranagar, Bengaluru 560038',
        adminName: 'Ramesh Kulkarni',
        approvalStatus: 'APPROVED',
        totalFlatsCount: 48,
        declaredFloorsCount: buildingFloorsSeed.length,
        verifiedResidentsCount: 41,
        floors: buildingFloorsSeed,
        residents: residentRequestsSeed,
        windows: coordinationWindowsSeed,
        floorDeliveries: floorDeliveryOverviewSeed,
        announcements: announcementsSeed,
      };
    }
    const apiResponse = await requestJson<ApiResponse<BuildingAdminSnapshot>>(
      '/buildings/me/dashboard',
      { token }
    );
    return apiResponse.data;
  },

  async addFloor(name: string, token?: string) {
    if (appEnv.useMockData) return null;
    const apiResponse = await requestJson<ApiResponse<{ _id: string; name: string }>>(
      '/buildings/me/floors',
      { method: 'POST', body: { name }, token }
    );
    return apiResponse.data;
  },

  async addFlat(
    floorId: string,
    payload: { flatNumber: string; residentName?: string; occupancyType?: 'Owner' | 'Renter' | 'Vacant'; phone?: string } | string,
    token?: string
  ) {
    if (appEnv.useMockData) return null;
    const body = typeof payload === 'string' ? { flatNumber: payload } : payload;
    const apiResponse = await requestJson<ApiResponse<{ _id: string; flatNumber: string }>>(
      `/buildings/me/floors/${floorId}/flats`,
      { method: 'POST', body, token }
    );
    return apiResponse.data;
  },

  async reviewResident(
    membershipId: string,
    decision: 'APPROVED' | 'REJECTED',
    token?: string
  ): Promise<void> {
    if (appEnv.useMockData) return;
    await requestJson(`/residents/${membershipId}/review`, {
      method: 'PATCH',
      body: { decision },
      token,
    });
  },

  async toggleWindow(slotId: string, token?: string): Promise<void> {
    if (appEnv.useMockData) return;
    await requestJson(`/buildings/me/slots/${slotId}/toggle`, {
      method: 'PATCH',
      token,
    });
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
    const apiResponse = await requestJson<ApiResponse<BuildingAnnouncement>>(
      '/announcements',
      {
        method: 'POST',
        body: payload,
        token,
      }
    );
    return apiResponse.data;
  },

  async updateAnnouncement(
    announcementId: string,
    payload: { title: string; body: string },
    token?: string
  ): Promise<void> {
    if (appEnv.useMockData) return;
    await requestJson(`/announcements/${announcementId}`, {
      method: 'PATCH',
      body: payload,
      token,
    });
  },

  async deleteAnnouncement(announcementId: string, token?: string): Promise<void> {
    if (appEnv.useMockData) return;
    await requestJson(`/announcements/${announcementId}`, {
      method: 'DELETE',
      token,
    });
  },

  async updateBuildingProfile(
    payload: { buildingName: string; address: string },
    token?: string
  ): Promise<void> {
    if (appEnv.useMockData) return;
    await requestJson('/buildings/me/profile', {
      method: 'PATCH',
      body: payload,
      token,
    });
  },

  async fetchBuildingGroupDeals(token?: string): Promise<GroupDeal[]> {
    if (appEnv.useMockData) return [];
    const apiResponse = await requestJson<ApiResponse<GroupDeal[]>>('/groups?mine=true', {
      token,
    });
    return apiResponse.data;
  },

  async placeBuildingGroupOrder(dealId: string, token?: string) {
    if (appEnv.useMockData) {
      return { bulkOrderNumber: `#BGO-${Date.now()}`, bulkOrderId: `bulk-${Date.now()}` };
    }
    const apiResponse = await requestJson<
      ApiResponse<{
        bulkOrderId: string;
        bulkOrderNumber: string;
        totalQuantity: number;
        totalParticipants: number;
      }>
    >(`/groups/${dealId}/place-order`, {
      method: 'POST',
      token,
    });
    return apiResponse.data;
  },

  async fetchBuildingBulkOrders(token?: string): Promise<BuildingBulkOrder[]> {
    if (appEnv.useMockData) return [];
    const apiResponse = await requestJson<
      ApiResponse<{ scope: string; orders: BuildingBulkOrder[] }>
    >('/bulk-orders', { token });
    return apiResponse.data.orders ?? [];
  },
};
