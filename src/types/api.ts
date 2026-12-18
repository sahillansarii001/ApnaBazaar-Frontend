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

export interface SignupAddressInput {
  label: string;
  flatNumber?: string;
  buildingName?: string;
  street: string;
  area: string;
  city: string;
  state?: string;
  pinCode: string;
  latitude?: number;
  longitude?: number;
  deliveryInstructions?: string;
}

export interface SignupOtpRequest {
  phone: string;
  email: string;
  firstName?: string;
}

export interface SignupOtpRequestResponse {
  phone: string;
  email: string;
  expiresInSeconds: number;
  emailDispatched: boolean;
  devOtpHints?: {
    emailOtp?: string;
  };
}

export interface SignupOtpVerifyRequest {
  phone: string;
  email: string;
  emailOtp: string;
}

export interface SignupOtpVerifyResponse {
  verified: boolean;
  emailVerified: boolean;
  registrationVerificationToken: string;
}

export interface ReverseGeocodedAddress {
  formattedAddress: string;
  street: string;
  area: string;
  city: string;
  state: string;
  pinCode: string;
  buildingHint?: string;
  latitude: number;
  longitude: number;
  source: 'google-maps' | 'osm-nominatim' | 'coordinate-fallback';
}

export interface PinCodeLookupResponse {
  pinCode: string;
  found: boolean;
  area: string;
  areaSuggestions: string[];
  city: string;
  state: string;
  latitude?: number;
  longitude?: number;
  source: 'india-post' | 'google-maps' | 'pincode-directory' | 'not-found';
}

export interface CreateCustomerAddressRequest {
  label: string;
  name: string;
  phoneNumber: string;
  flatNumber: string;
  buildingName: string;
  street: string;
  area: string;
  city: string;
  state?: string;
  pinCode: string;
  latitude?: number;
  longitude?: number;
  deliveryInstructions?: string;
  isDefault?: boolean;
}

export interface DigiLockerInitiateResponse {
  sessionId: string;
  mode: 'live-oauth' | 'dev-sandbox';
  status: 'PENDING' | 'VERIFIED' | 'FAILED';
  authorizeUrl?: string;
  sandboxOtpHint?: string;
}

export interface DigiLockerVerifiedResult {
  sessionId: string;
  status: 'PENDING' | 'VERIFIED' | 'FAILED';
  mode: 'live-oauth' | 'dev-sandbox';
  maskedAadhaar?: string;
  verifiedHolderName?: string;
  digiLockerRefId?: string;
  digiLockerVerificationToken?: string;
}

export interface RegisterRequest {
  firstName?: string;
  lastName?: string;
  fullName?: string;
  phone: string;
  email?: string;
  password: string;
  confirmPassword?: string;
  role: 'customer' | 'vendor' | 'delivery' | 'building-admin';
  registrationVerificationToken?: string;
  address?: SignupAddressInput;
  shopName?: string;
  mapLink?: string;
  shopImage?: string;
  digiLockerVerificationToken?: string;
  vehicleType?: string;
  vehicleNumber?: string;
  zone?: string;
  buildingName?: string;
  societyFullName?: string;
  designation?: string;
  totalFloors?: number;
  totalFlats?: number;
  buildingImage?: string;
  flatNumber?: string;
}

export interface CreateGroupDealRequest {
  productId: string;
  shopId?: string;
  targetQuantity: number;
  initialQuantity: number;
  buildingName: string;
  tiers?: { rangeLabel: string; minQuantity: number; maxQuantity?: number; pricePerUnit: number }[];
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
  groupTargetQuantity?: number;
  groupDiscountPercent?: number;
}

export interface CreateAnnouncementRequest {
  category: 'Delivery Schedule' | 'Maintenance' | 'Apna बाजार Update';
  title: string;
  body: string;
}

export interface UpdateMyProfileRequest {
  firstName?: string;
  lastName?: string;
  fullName?: string;
  phone?: string;
  email?: string;
  avatarUrl?: string | null;
  zone?: string;
  shopName?: string;
  designation?: string;
  vehicleType?: string;
  vehicleNumber?: string;
}
