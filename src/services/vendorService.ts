import { appEnv } from '@/constants/env';
import { requestJson } from '@/services/apiClient';
import type { ApiResponse, UpsertVendorProductRequest } from '@/types/api';
import type {
  GroupDeal,
  VendorInventoryItem,
  VendorOrder,
  VendorOrderStatus,
  VendorTransaction,
} from '@/types/domain';

export interface VendorDashboardSnapshot {
  isShopOpen?: boolean;
  todaySales?: number;
  availableBalance?: number;
  pendingSettlement?: number;
  totalRevenue?: number;
  orders: VendorOrder[];
  products: VendorInventoryItem[];
  deals: GroupDeal[];
  hourlySales: { label: string; value: number; color: string }[];
  transactions: VendorTransaction[];
}

export const vendorService = {
  async fetchDashboard(token?: string): Promise<VendorDashboardSnapshot> {
    if (appEnv.useMockData) {
      return {
        isShopOpen: true,
        todaySales: 0,
        availableBalance: 0,
        pendingSettlement: 0,
        totalRevenue: 0,
        orders: [],
        products: [],
        deals: [],
        hourlySales: [],
        transactions: [],
      };
    }
    const apiResponse = await requestJson<ApiResponse<VendorDashboardSnapshot>>(
      '/vendors/dashboard',
      { token }
    );
    return apiResponse.data;
  },

  async toggleShopOpen(isOpen: boolean, token?: string): Promise<void> {
    if (appEnv.useMockData) return;
    await requestJson('/vendors/shop/toggle-open', {
      method: 'PATCH',
      body: { isOpen },
      token,
    });
  },

  async updateOrderStatus(
    orderId: string,
    status: VendorOrderStatus,
    token?: string
  ): Promise<void> {
    if (appEnv.useMockData) return;
    await requestJson(`/vendors/orders/${orderId}/status`, {
      method: 'PATCH',
      body: { status },
      token,
    });
  },

  async rejectOrder(orderId: string, reason: string, token?: string): Promise<void> {
    if (appEnv.useMockData) return;
    await requestJson(`/vendors/orders/${orderId}/reject`, {
      method: 'POST',
      body: { reason },
      token,
    });
  },

  async fetchPickupQr(shopOrderId: string, token: string) {
    const apiResponse = await requestJson<
      ApiResponse<{
        packageId: string;
        packageCode: string;
        purpose: 'PICKUP';
        token: string;
        qrDataUrl: string;
        expiresAt: string;
      }>
    >(`/vendors/orders/${shopOrderId}/pickup-qr`, { token });
    return apiResponse.data;
  },

  async saveProduct(
    payload: UpsertVendorProductRequest,
    token?: string
  ): Promise<VendorInventoryItem> {
    if (appEnv.useMockData) {
      return {
        id: `vp-${Date.now()}`,
        name: payload.name,
        category: payload.category,
        packSize: payload.packSize,
        stockCount: payload.stockCount,
        stockUnit: payload.stockUnit,
        price: payload.price,
        isLowStock: payload.stockCount <= 10,
        isActive: true,
        imageKey: 'basmatiRice',
      };
    }
    const apiResponse = await requestJson<ApiResponse<VendorInventoryItem>>('/products', {
      method: 'POST',
      body: payload,
      token,
    });
    return apiResponse.data;
  },

  async updateProduct(
    productId: string,
    payload: { price?: number; stockCount?: number; imageUrl?: string },
    token?: string
  ): Promise<void> {
    if (appEnv.useMockData) return;
    await requestJson(`/products/${productId}`, {
      method: 'PATCH',
      body: payload,
      token,
    });
  },

  async addCategory(name: string, token?: string): Promise<string> {
    const trimmed = name.trim();
    if (!trimmed) return name;
    if (appEnv.useMockData) return trimmed;
    await requestJson('/categories', {
      method: 'POST',
      body: { name: trimmed },
      token,
    });
    return trimmed;
  },

  async adjustInventory(
    productId: string,
    delta: number,
    token?: string
  ): Promise<void> {
    if (appEnv.useMockData) return;
    await requestJson(`/inventory/${productId}/adjust`, {
      method: 'PATCH',
      body: { delta, reason: 'VENDOR_RESTOCK' },
      token,
    });
  },

  async withdrawBalance(token?: string): Promise<void> {
    if (appEnv.useMockData) return;
    await requestJson('/vendors/settlements/withdraw', {
      method: 'POST',
      token,
    });
  },
};
