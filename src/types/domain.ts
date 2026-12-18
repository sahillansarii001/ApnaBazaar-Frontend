import type { StitchImageKey } from '@/constants/stitchImages';

export type UserRole =
  | 'customer'
  | 'vendor'
  | 'delivery'
  | 'super-admin'
  | 'building-admin';

export type PartnerApprovalStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'REJECTED'
  | 'DOCS_REQUESTED';

export type SavedAddressLabelPreset = 'Home' | 'Work' | 'Hotel' | 'Other';

export interface CustomerSavedAddress {
  _id: string;
  label: string;
  name: string;
  phoneNumber: string;
  buildingName: string;
  flatNumber: string;
  street: string;
  area: string;
  city: string;
  state: string;
  pinCode: string;
  latitude?: number;
  longitude?: number;
  deliveryInstructions?: string;
  isDefault: boolean;
}

export interface UserSession {
  id: string;
  role: UserRole;
  approvalStatus?: PartnerApprovalStatus;
  fullName: string;
  firstName?: string;
  lastName?: string;
  phone: string;
  email?: string | null;
  avatarUrl?: string | null;
  buildingName: string;
  flatLabel: string;
  addressLine: string;
  zone?: string;
  shopName?: string;
  vehicleType?: string;
  vehicleNumber?: string;
  designation?: string;
  hasSavedAddress?: boolean;
  token: string;
}

export interface ProductCategory {
  id: string;
  label: string;
  icon: string;
}

export interface ShopSummary {
  id: string;
  name: string;
  distanceKm: number;
  rating: number;
  deliveryEtaMins: number;
  activeGroupDealsCount: number;
  subtitle: string;
  icon?: string;
  imageKey?: StitchImageKey;
}

export interface GroupDiscountTier {
  id: string;
  rangeLabel: string;
  minQuantity: number;
  maxQuantity?: number;
  pricePerUnit: number;
}

export interface ProductOfferByShop {
  shopId: string;
  shopName: string;
  distanceKm: number;
  hasActiveGroupDeal: boolean;
  joinedQuantityText?: string;
  unitPrice: number;
}

export interface ProductPackOption {
  id: string;
  label: string;
  weightText: string;
  regularPrice: number;
}

export interface ProductItem {
  id: string;
  name: string;
  brand: string;
  categoryId: string;
  categoryLabel: string;
  description: string;
  packSummary: string;
  shopId: string;
  shopName: string;
  price: number;
  mrp: number;
  discountPercent: number;
  groupTargetQuantity?: number;
  groupDiscountPercent?: number;
  unitLabel: string;
  stockCount: number;
  stockUnit: string;
  imageKey: StitchImageKey;
  imageUrl?: string;
  packOptions: ProductPackOption[];
  discountTiers: GroupDiscountTier[];
  nearbyOffers: ProductOfferByShop[];
  linkedDealId?: string;
  isFeaturedPopular?: boolean;
}

export interface GroupParticipant {
  id: string;
  name: string;
  initials: string;
  flatLabel: string;
  joinedAgoText: string;
  quantity: number;
  unit: string;
  isCreator?: boolean;
  isCurrentUser?: boolean;
  isOrderDone?: boolean;
}

export interface GroupDeal {
  id: string;
  campaignCode: string;
  status?: string;
  buildingId?: string;
  title: string;
  productId: string;
  productTitle: string;
  shopId: string;
  shopName: string;
  distanceKm: number;
  shopRating: number;
  imageKey: StitchImageKey;
  unitLabel: string;
  currentQuantity: number;
  targetQuantity: number;
  participantsCount: number;
  finishedParticipantsCount?: number;
  allParticipantsDone?: boolean;
  timeRemainingText: string;
  currentPrice: number;
  regularPrice: number;
  nextTierPrice: number;
  nextTierThresholdText: string;
  creatorName: string;
  creatorInitials: string;
  creatorBuilding: string;
  tiers: GroupDiscountTier[];
  participants: GroupParticipant[];
  isNearby: boolean;
  joinedByCurrentUser: boolean;
  userCommittedQuantity: number;
  createdByCurrentUser: boolean;
}

export interface CartItem {
  id: string;
  productId: string;
  shopId: string;
  name: string;
  unitDetail: string;
  unitPrice: number;
  regularUnitPrice?: number;
  quantity: number;
  isGroupDeal: boolean;
  imageKey?: StitchImageKey;
  fallbackIcon?: string;
}

export interface CartShopGroup {
  shopId: string;
  shopName: string;
  distanceKm: number;
  packageLabel: string;
  items: CartItem[];
}

export type CustomerOrderStatus =
  | 'Pending Payment'
  | 'Confirmed'
  | 'Preparing'
  | 'Ready for Pickup'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Cancelled';

export interface CustomerOrderPackageSummary {
  id: string;
  packageCode: string;
  pickupVerified: boolean;
  handoverVerified: boolean;
}

export interface CustomerOrderRecord {
  id: string;
  orderNumber: string;
  shopSummary: string;
  itemsSummary: string;
  totalAmount: number;
  savingsAmount: number;
  status: CustomerOrderStatus;
  rawStatus?: string;
  paymentMethod?: string;
  paymentStatus?: string;
  placedAtText: string;
  paymentLabel: string;
  isGroupOrder: boolean;
  packages?: CustomerOrderPackageSummary[];
}

export type VendorOrderStatus = 'new' | 'preparing' | 'ready' | 'done';

export interface VendorGroupParticipantOrder {
  shopOrderId: string;
  orderNumber: string;
  name: string;
  flatLabel: string;
  addressLine: string;
  itemsLine: string;
  amount: number;
  paymentStatus: string;
  status: VendorOrderStatus;
}

export interface VendorOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  placedTime: string;
  summaryText: string;
  itemsLine: string;
  addressLine: string;
  amount: number;
  paymentStatus: string;
  status: VendorOrderStatus;
  rawStatus?: string;
  isGroupDeal: boolean;
  groupCampaignId?: string;
  shopOrderIds?: string[];
  groupParticipants?: VendorGroupParticipantOrder[];
  packages?: CustomerOrderPackageSummary[];
}

export interface VendorInventoryItem {
  id: string;
  name: string;
  category: string;
  packSize: string;
  stockCount: number;
  stockUnit: string;
  price: number;
  groupTargetQuantity?: number;
  groupDiscountPercent?: number;
  isLowStock: boolean;
  isActive: boolean;
  imageKey: StitchImageKey;
  imageUrl?: string;
}

export interface VendorTransaction {
  id: string;
  title: string;
  subtitle: string;
  amount: number;
}

export type DeliveryRequestStatus = 'new' | 'active' | 'completed';

export interface DeliveryPackageItem {
  id: string;
  code: string;
  description: string;
  verified: boolean;
  pickupVerified?: boolean;
  handoverVerified?: boolean;
}

export interface DeliveryAssignment {
  id: string;
  orderNumber: string;
  tagLabel: string;
  packageSummary: string;
  estMinutes: number;
  payoutAmount: number;
  totalDistanceKm: number;
  pickupShopName: string;
  pickupShopPhone?: string;
  pickupAddressLine: string;
  pickupDistanceText: string;
  pickupLatitude?: number;
  pickupLongitude?: number;
  dropLatitude?: number;
  dropLongitude?: number;
  dropTitle: string;
  dropAddressLine: string;
  dropCustomerName: string;
  dropCustomerPhone: string;
  dropNote: string;
  paymentLabel: string;
  status: DeliveryRequestStatus;
  rawStatus?: string;
  packages: DeliveryPackageItem[];
}

export type BuildingBulkOrderStatus =
  | 'OPEN'
  | 'ACCEPTED'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED';

export interface BuildingBulkOrderParticipant {
  userId: string;
  name: string;
  flatLabel: string;
  quantity: number;
}

export interface BuildingBulkOrder {
  id: string;
  bulkOrderNumber: string;
  buildingId?: string;
  buildingName: string;
  campaignId?: string;
  campaignCode?: string;
  productId: string;
  productName: string;
  packLabel: string;
  quantity: number;
  unitPrice: number;
  totalAmount: number;
  status: BuildingBulkOrderStatus;
  paymentMethod: string;
  paymentStatus: string;
  participants: BuildingBulkOrderParticipant[];
  acceptedByVendorId?: string;
  acceptedByShopId?: string;
  acceptedAt?: string;
  outForDeliveryAt?: string;
  deliveredAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface DeliveryPayoutEntry {
  id: string;
  title: string;
  subtitle: string;
  amount: number;
}

export type CustomerAccountStatus = 'active' | 'blocked';

export interface PlatformCustomer {
  id: string;
  userId?: string;
  role?: UserRole;
  roleLabel?: string;
  initials: string;
  fullName: string;
  maskedPhone: string;
  joinedMonth: string;
  ordersCount: number;
  totalSpentText: string;
  zone: string;
  status: CustomerAccountStatus;
  isNewToday?: boolean;
}

export interface PlatformUser {
  id: string;
  userId: string;
  role: UserRole;
  roleLabel: string;
  initials: string;
  firstName?: string;
  lastName?: string;
  fullName: string;
  phone?: string;
  maskedPhone: string;
  email?: string | null;
  joinedMonth: string;
  totalSpentText: string;
  summaryText: string;
  zone: string;
  shopName?: string;
  shopArea?: string;
  partnerCode?: string;
  vehicleType?: string;
  vehicleNumber?: string;
  designation?: string;
  buildingName?: string;
  status: CustomerAccountStatus;
  isNewToday?: boolean;
}

export interface VendorVerificationDoc {
  id: string;
  title: string;
  referenceNumber: string;
  icon: string;
  status?: string;
  reviewNote?: string;
}

export interface PendingVendorApplication {
  id: string;
  vendorId?: string;
  applicationCode: string;
  shopName: string;
  ownerName: string;
  ownerPhone?: string;
  ownerEmail?: string;
  emailVerified?: boolean;
  submittedDate: string;
  address: string;
  area?: string;
  city?: string;
  state?: string;
  pinCode?: string;
  mapLink?: string;
  coverUrl?: string;
  maskedPhone: string;
  categories: string;
  imageKey: StitchImageKey;
  status: 'pending' | 'approved' | 'rejected' | 'docs-requested';
  isSuspended?: boolean;
  documents: VendorVerificationDoc[];
}

export interface PlatformOrderItemDetail {
  id: string;
  productName: string;
  packLabel: string;
  quantity: number;
  unitPrice: number;
  mrpUnitPrice: number;
  lineTotal: number;
  isGroupDeal: boolean;
}

export interface PlatformOrderPackageDetail {
  id: string;
  packageCode: string;
  description: string;
  pickupVerified: boolean;
  handoverVerified: boolean;
}

export interface PlatformShopOrderSplit {
  id: string;
  vendorOrderNumber: string;
  shopName: string;
  status: string;
  statusLabel: string;
  rejectionReason?: string;
  subtotal: number;
  discountAmount: number;
  platformCommission: number;
  netShopAmount: number;
  isGroupDeal: boolean;
  items: PlatformOrderItemDetail[];
  packages: PlatformOrderPackageDetail[];
}

export interface PlatformOrderTimelineEntry {
  id: string;
  fromStatus?: string;
  toStatus: string;
  note?: string;
  timestampLabel: string;
}

export interface PlatformOrderRecord {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone?: string;
  customerEmail?: string;
  buildingName?: string;
  flatLabel?: string;
  deliveryAddress?: string;
  shopSummary: string;
  amount: number;
  subtotal?: number;
  groupSavings?: number;
  couponDiscount?: number;
  couponCode?: string;
  deliveryFee?: number;
  platformCommission?: number;
  itemsCount?: number;
  isGroupOrder?: boolean;
  paymentLabel: string;
  paymentMethod?: string;
  paymentStatus?: string;
  paymentReference?: string;
  status: 'Pending' | 'Preparing' | 'Out for Delivery' | 'Delivered' | 'Cancelled';
  rawStatus?: string;
  placedAtLabel?: string;
  metaLine: string;
  deliveryPartner?: {
    name: string;
    phone?: string;
    partnerCode?: string;
    vehicleType?: string;
    vehicleNumber?: string;
    assignmentStatus?: string;
    totalDistanceKm?: number;
    payoutAmount?: number;
  };
  shopOrders?: PlatformShopOrderSplit[];
  timeline?: PlatformOrderTimelineEntry[];
}

export interface BuildingFlat {
  id: string;
  flatNumber: string;
  residentName: string;
  occupancyText: string;
  status: 'Verified' | 'Vacant' | 'Pending';
}

export interface BuildingFloor {
  id: string;
  name: string;
  flats: BuildingFlat[];
}

export interface ResidentRequest {
  id: string;
  initials: string;
  fullName: string;
  flatInfo: string;
  maskedPhone: string;
  documentNote: string;
  status: 'pending' | 'verified' | 'rejected';
}

export interface CoordinationWindow {
  id: string;
  title: string;
  bookedCount: number;
  capacityCount: number;
  status: 'Active' | 'Open';
}

export interface BuildingAnnouncement {
  id: string;
  category: 'Delivery Schedule' | 'Maintenance' | 'Apna बाजार Update';
  timestampLabel: string;
  title: string;
  body: string;
  recipientCount: number;
}

export type SupportTicketStatus =
  | 'OPEN'
  | 'IN_PROGRESS'
  | 'RESOLVED'
  | 'ESCALATED'
  | 'CLOSED';

export type SupportTicketPriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface SupportTicketReplyItem {
  _id: string;
  message: string;
  authorName: string;
  authorRole: string;
  createdAt: string;
}

export interface SupportTicketRecord {
  _id: string;
  ticketCode: string;
  subject: string;
  description?: string;
  priority: SupportTicketPriority | string;
  status: SupportTicketStatus | string;
  customerName?: string;
  customerPhone?: string;
  orderNumber?: string;
  resolutionNote?: string;
  createdAt?: string;
  replies?: SupportTicketReplyItem[];
}

export interface BuildingIncomingDelivery {
  assignmentId: string;
  orderNumber: string;
  dropFlatLabel: string;
  shopSummary: string;
  packagesCount: number;
  partnerName: string;
  partnerPhone: string;
  partnerVehicle: string;
  etaMinutes: number;
  status: string;
  statusLabel: string;
}

export type CouponDiscountType = 'PERCENTAGE' | 'FIXED';

export interface CouponRecord {
  _id: string;
  code: string;
  title: string;
  discountType: CouponDiscountType;
  discountValue: number;
  minOrderValue: number;
  maxDiscountAmount?: number;
  startsAt?: string;
  expiresAt?: string;
  usageLimit: number;
  usedCount: number;
  perUserLimit: number;
  firstGroupOrderOnly: boolean;
  isActive: boolean;
}
