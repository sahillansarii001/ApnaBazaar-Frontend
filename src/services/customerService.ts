import { appEnv } from '@/constants/env';
import {
  customerCategories,
  customerOrdersSeed,
  groupDealsSeed,
  nearbyShopsSeed,
  productsSeed,
} from '@/mocks/customerSeed';
import { requestJson } from '@/services/apiClient';
import type {
  ApiResponse,
  CreateGroupDealRequest,
  JoinGroupDealRequest,
  PlaceOrderRequest,
} from '@/types/api';
import type {
  CustomerOrderRecord,
  GroupDeal,
  ProductCategory,
  ProductItem,
  ShopSummary,
} from '@/types/domain';

export interface CustomerCatalogSnapshot {
  categories: ProductCategory[];
  shops: ShopSummary[];
  products: ProductItem[];
  groupDeals: GroupDeal[];
  orders: CustomerOrderRecord[];
}

export const customerService = {
  async fetchCatalog(): Promise<CustomerCatalogSnapshot> {
    if (appEnv.useMockData) {
      return {
        categories: customerCategories,
        shops: nearbyShopsSeed,
        products: productsSeed,
        groupDeals: groupDealsSeed,
        orders: customerOrdersSeed,
      };
    }
    const res = await requestJson<ApiResponse<CustomerCatalogSnapshot>>('/customer/catalog');
    return res.data;
  },

  async joinGroupDeal(payload: JoinGroupDealRequest, token?: string): Promise<GroupDeal> {
    if (appEnv.useMockData) {
      const target = groupDealsSeed.find((deal) => deal.id === payload.dealId) ?? groupDealsSeed[0];
      return {
        ...target,
        currentQuantity: target.currentQuantity + payload.quantity,
        joinedByCurrentUser: true,
        userCommittedQuantity: target.userCommittedQuantity + payload.quantity,
      };
    }
    const res = await requestJson<ApiResponse<GroupDeal>>(`/group-deals/${payload.dealId}/join`, {
      method: 'POST',
      body: { quantity: payload.quantity },
      token,
    });
    return res.data;
  },

  async createGroupDeal(payload: CreateGroupDealRequest, token?: string): Promise<GroupDeal> {
    if (appEnv.useMockData) {
      const product = productsSeed.find((item) => item.id === payload.productId) ?? productsSeed[0];
      return {
        ...groupDealsSeed[0],
        id: `deal-${Date.now()}`,
        campaignCode: `#GRP-${Math.floor(4100 + Math.random() * 800)}`,
        title: `${product.name} (${product.packOptions[0]?.weightText ?? '1 kg'})`,
        productId: product.id,
        productTitle: product.name,
        shopId: product.shopId,
        shopName: product.shopName,
        currentQuantity: payload.initialQuantity,
        targetQuantity: payload.targetQuantity,
        participantsCount: 1,
        timeRemainingText: '06h 00m left',
        creatorName: 'Sahil Verma',
        creatorInitials: 'SV',
        creatorBuilding: payload.buildingName,
        joinedByCurrentUser: true,
        userCommittedQuantity: payload.initialQuantity,
        createdByCurrentUser: true,
      };
    }
    const res = await requestJson<ApiResponse<GroupDeal>>('/group-deals', {
      method: 'POST',
      body: payload,
      token,
    });
    return res.data;
  },

  async placeMultiShopOrder(payload: PlaceOrderRequest, token?: string): Promise<CustomerOrderRecord> {
    if (appEnv.useMockData) {
      return {
        id: `ord-${Date.now()}`,
        orderNumber: `#AB-${Math.floor(8510 + Math.random() * 400)}`,
        shopSummary: `${payload.shopIds.length} local shops`,
        itemsSummary: 'Combined multi-shop checkout',
        totalAmount: 640,
        savingsAmount: 40,
        status: 'Confirmed',
        placedAtText: 'Just now',
        paymentLabel: `Paid (${payload.paymentMethod})`,
        isGroupOrder: true,
      };
    }
    const res = await requestJson<ApiResponse<CustomerOrderRecord>>('/orders/checkout', {
      method: 'POST',
      body: payload,
      token,
    });
    return res.data;
  },
};
