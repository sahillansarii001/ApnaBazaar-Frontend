import type {
  CouponRecord,
  PendingVendorApplication,
  PlatformCustomer,
  PlatformOrderRecord,
  PlatformUser,
  SupportTicketRecord,
} from '@/types/domain';

export const platformCustomersSeed: PlatformCustomer[] = [];
export const platformUsersSeed: PlatformUser[] = [];

export const pendingVendorApplicationsSeed: PendingVendorApplication[] = [];

export const platformOrdersSeed: PlatformOrderRecord[] = [];

export const platformGmvBarsSeed: { label: string; heightPercent: number; color: string }[] = [];

export const topPerformingShopsSeed: { id: string; rankTitle: string; meta: string; revenueText: string }[] = [];

export const deliveryPartnersSeed: {
  id: string;
  partnerCode: string;
  fullName: string;
  phone: string;
  zone: string;
  isOnline: boolean;
  verificationStatus: string;
  completedTrips: number;
}[] = [];

export const refundsSeed: {
  _id: string;
  amount: number;
  reason: string;
  status: string;
}[] = [];

export const supportTicketsSeed: SupportTicketRecord[] = [];

export const buildingsSeed: { _id: string; name: string; area: string; approvalStatus: string }[] = [];

export const couponsSeed: CouponRecord[] = [];

export const groupCampaignsSeed: {
  _id: string;
  campaignCode: string;
  title: string;
  currentQuantity: number;
  targetQuantity: number;
  status: string;
}[] = [];

export const platformStatsSeed = {
  totalRevenue: 0,
  totalOrders: 0,
  totalUsersCount: 0,
  customersCount: 0,
  vendorsCount: 0,
  pendingVendorsCount: 0,
  deliveryPartnersCount: 0,
  onlinePartnersCount: 0,
  activeGroupDealsCount: 0,
  openTicketsCount: 0,
  pendingRefundsCount: 0,
  groupSharePercent: 0,
};
