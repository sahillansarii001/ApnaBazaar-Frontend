import type {
  GroupDeal,
  VendorInventoryItem,
  VendorOrder,
  VendorTransaction,
} from '@/types/domain';

export const vendorOrdersSeed: VendorOrder[] = [];

export const vendorProductsSeed: VendorInventoryItem[] = [];

export const vendorDealsSeed: GroupDeal[] = [];

export const vendorHourlySalesSeed: { label: string; value: number; color: string }[] = [];

export const vendorTransactionsSeed: VendorTransaction[] = [];
