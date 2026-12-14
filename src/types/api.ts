import type { UserRole } from '@/types/domain';

export interface PaginationMeta {
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  meta?: PaginationMeta;
  timestamp: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface LoginRequest {
  identifier?: string;
  phone?: string;
  email?: string;
  password?: string;
  supabaseAccessToken?: string;
  role?: UserRole;
}

export interface RegisterRequest {
  fullName: string;
  phone: string;
  email?: string;
  password: string;
  role: 'customer' | 'vendor' | 'delivery' | 'building-admin';
  buildingName?: string;
  flatNumber?: string;
}

export interface CreateGroupDealRequest {
  productId: string;
  shopId?: string;
  targetQuantity: number;
  initialQuantity: number;
  buildingName: string;
}

export interface JoinGroupDealRequest {
  dealId: string;
  quantity: number;
  flatLabel?: string;
}

export interface CheckoutCartLineInput {
  productId: string;
  shopId: string;
  quantity: number;
  isGroupDeal: boolean;
  groupCampaignId?: string;
}

export interface PlaceOrderRequest {
  buildingName: string;
  flatLabel: string;
  paymentMethod: 'UPI' | 'CARD' | 'NET_BANKING' | 'COD' | 'Card';
  couponCode?: string;
  idempotencyKey?: string;
  shopIds?: string[];
  items?: CheckoutCartLineInput[];
}

export interface UpsertVendorProductRequest {
  name: string;
  category: string;
  packSize: string;
  price: number;
  stockCount: number;
  stockUnit: string;
}

export interface CreateAnnouncementRequest {
  category: 'Delivery Schedule' | 'Maintenance' | 'Apna बाजार Update';
  title: string;
  body: string;
}
