import { appEnv } from '@/constants/env';
import {
  vendorDealsSeed,
  vendorHourlySalesSeed,
  vendorOrdersSeed,
  vendorProductsSeed,
  vendorTransactionsSeed,
} from '@/mocks/vendorSeed';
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
  orders: VendorOrder[];
  products: VendorInventoryItem[];
  deals: GroupDeal[];
  hourlySales: typeof vendorHourlySalesSeed;
  transactions: VendorTransaction[];
}

export const vendorService = {
  async fetchDashboard(): Promise<VendorDashboardSnapshot> {
    if (appEnv.useMockData) {
      return {
        orders: vendorOrdersSeed,
        products: vendorProductsSeed,
        deals: vendorDealsSeed,
        hourlySales: vendorHourlySalesSeed,
        transactions: vendorTransactionsSeed,
      };
    }
    const apiResponse = await requestJson<ApiResponse<VendorDashboardSnapshot>>('/vendor/dashboard');
    return apiResponse.data;
  },

  async updateOrderStatus(orderId: string, status: VendorOrderStatus, token?: string): Promise<void> {
    if (appEnv.useMockData) return;
    await requestJson(`/vendor/orders/${orderId}/status`, {
      method: 'PATCH',
      body: { status },
      token,
    });
  },

  async saveProduct(payload: UpsertVendorProductRequest, token?: string): Promise<VendorInventoryItem> {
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
    const apiResponse = await requestJson<ApiResponse<VendorInventoryItem>>('/vendor/products', {
      method: 'POST',
      body: payload,
      token,
    });
    return apiResponse.data;
  },
};
