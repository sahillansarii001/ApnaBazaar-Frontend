export interface ApiResponse<T> {
  data: T;
  message?: string;
  timestamp: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface CreateGroupDealRequest {
  productId: string;
  shopId: string;
  targetQuantity: number;
  initialQuantity: number;
  buildingName: string;
}

export interface JoinGroupDealRequest {
  dealId: string;
  quantity: number;
}

export interface PlaceOrderRequest {
  buildingName: string;
  flatLabel: string;
  paymentMethod: 'UPI' | 'Card' | 'COD';
  shopIds: string[];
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
