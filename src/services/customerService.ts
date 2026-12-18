import { appEnv } from '@/constants/env';
import { customerOrdersSeed } from '@/mocks/customer/cartAndOrdersSeed';
import {
  customerCategories,
  nearbyShopsSeed,
} from '@/mocks/customer/categoriesAndShopsSeed';
import { groupDealsSeed } from '@/mocks/customer/groupDealsSeed';
import { productsSeed } from '@/mocks/customer/productsCatalogSeed';
import { requestJson } from '@/services/apiClient';
import type {
  ApiResponse,
  CreateCustomerAddressRequest,
  CreateGroupDealRequest,
  JoinGroupDealRequest,
  PinCodeLookupResponse,
  PlaceOrderRequest,
  ReverseGeocodedAddress,
} from '@/types/api';
import type {
  CartItem,
  CustomerOrderRecord,
  CustomerSavedAddress,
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

export interface ServerCartResponse {
  cartId: string;
  couponCode: string | null;
  items: CartItem[];
  summary: {
    regularSubtotal: number;
    discountedSubtotal: number;
    groupSavings: number;
    couponDiscount: number;
    deliveryFee: number;
    finalTotal: number;
    shopCount: number;
    totalItemsCount: number;
  };
}

export interface CheckoutResponsePayload {
  order: {
    _id: string;
    orderNumber: string;
    payableTotal: number;
    groupSavingsAmount: number;
    overallStatus: string;
    paymentMethod: string;
    isGroupOrder: boolean;
  };
  gatewayOrder?: {
    gatewayOrderId: string;
    amountPaise: number;
    currency: string;
    mode?: 'live' | 'sandbox';
  } | null;
}

export interface RazorpayCheckoutSessionPayload {
  alreadyCaptured: boolean;
  orderId: string;
  orderNumber: string;
  checkoutToken?: string;
  checkoutPath?: string;
  keyId?: string;
  razorpayOrderId?: string;
  amountPaise?: number;
  currency?: string;
}

export interface PlaceOrderOutcome {
  order: CustomerOrderRecord;
  requiresRazorpayPayment: boolean;
  checkoutUrl?: string;
}

export interface OrderPaymentStatusPayload {
  orderId: string;
  orderNumber: string;
  payableTotal: number;
  paymentMethod: string;
  paymentStatus: 'PENDING' | 'CAPTURED' | 'FAILED' | 'REFUNDED' | 'PARTIALLY_REFUNDED';
  overallStatus: string;
}

export interface CustomerOrderDetailPayload {
  order: {
    _id: string;
    orderNumber: string;
    buildingName: string;
    flatLabel: string;
    deliveryAddressSnapshot: string;
    regularSubtotal: number;
    groupSavingsAmount: number;
    couponDiscountAmount: number;
    deliveryFee: number;
    payableTotal: number;
    paymentMethod: string;
    paymentStatus: string;
    overallStatus: string;
    placedAt: string;
    isGroupOrder: boolean;
  };
  shopOrders: {
    _id: string;
    vendorOrderNumber: string;
    subtotal: number;
    status: string;
    shopId?: {
      _id?: string;
      name?: string;
      addressLine?: string;
      phone?: string;
    };
  }[];
  items: {
    _id: string;
    shopOrderId: string;
    productName: string;
    packLabel: string;
    quantity: number;
    unitPrice: number;
    lineTotal: number;
  }[];
  statusHistory: {
    _id: string;
    fromStatus?: string;
    toStatus: string;
    note?: string;
    createdAt: string;
  }[];
}

export const customerService = {
  async fetchCatalog(token?: string): Promise<CustomerCatalogSnapshot> {
    if (appEnv.useMockData) {
      return {
        categories: customerCategories,
        shops: nearbyShopsSeed,
        products: productsSeed,
        groupDeals: groupDealsSeed,
        orders: customerOrdersSeed,
      };
    }
    const apiResponse = await requestJson<ApiResponse<CustomerCatalogSnapshot>>(
      '/customers/catalog',
      { token }
    );
    return apiResponse.data;
  },

  async fetchCart(token: string): Promise<ServerCartResponse> {
    const apiResponse = await requestJson<ApiResponse<ServerCartResponse>>('/cart', {
      token,
    });
    return apiResponse.data;
  },

  async addCartItem(
    payload: {
      productId: string;
      shopId: string;
      quantity: number;
      isGroupDeal: boolean;
      groupCampaignId?: string;
    },
    token: string
  ): Promise<ServerCartResponse> {
    const apiResponse = await requestJson<ApiResponse<ServerCartResponse>>('/cart/items', {
      method: 'POST',
      body: payload,
      token,
    });
    return apiResponse.data;
  },

  async updateCartItemQuantity(
    cartItemId: string,
    quantity: number,
    token: string
  ): Promise<ServerCartResponse> {
    const apiResponse = await requestJson<ApiResponse<ServerCartResponse>>(
      `/cart/items/${cartItemId}`,
      {
        method: 'PATCH',
        body: { quantity },
        token,
      }
    );
    return apiResponse.data;
  },

  async applyCoupon(code: string, token: string): Promise<ServerCartResponse> {
    const apiResponse = await requestJson<ApiResponse<ServerCartResponse>>('/cart/coupon', {
      method: 'POST',
      body: { code },
      token,
    });
    return apiResponse.data;
  },

  async markGroupDealDone(dealId: string, token?: string): Promise<GroupDeal> {
    if (appEnv.useMockData) {
      const targetDeal = groupDealsSeed.find((deal) => deal.id === dealId) ?? groupDealsSeed[0];
      return {
        ...targetDeal,
        joinedByCurrentUser: true,
        allParticipantsDone: true,
        finishedParticipantsCount: targetDeal.participantsCount,
      };
    }
    const apiResponse = await requestJson<ApiResponse<GroupDeal>>(
      `/groups/${dealId}/done`,
      { method: 'POST', token }
    );
    return apiResponse.data;
  },

  async joinGroupDeal(
    payload: JoinGroupDealRequest,
    token?: string
  ): Promise<GroupDeal> {
    if (appEnv.useMockData) {
      const targetDeal =
        groupDealsSeed.find((deal) => deal.id === payload.dealId) ?? groupDealsSeed[0];
      return {
        ...targetDeal,
        currentQuantity: targetDeal.currentQuantity + payload.quantity,
        joinedByCurrentUser: true,
        userCommittedQuantity: targetDeal.userCommittedQuantity + payload.quantity,
      };
    }
    const apiResponse = await requestJson<ApiResponse<GroupDeal>>(
      `/groups/${payload.dealId}/join`,
      {
        method: 'POST',
        body: { quantity: payload.quantity, flatLabel: payload.flatLabel },
        token,
      }
    );
    return apiResponse.data;
  },

  async createGroupDeal(
    payload: CreateGroupDealRequest,
    token?: string
  ): Promise<GroupDeal> {
    if (appEnv.useMockData) {
      const matchedProduct =
        productsSeed.find((product) => product.id === payload.productId) ??
        productsSeed[0];
      return {
        ...groupDealsSeed[0],
        id: `deal-${Date.now()}`,
        campaignCode: `#GRP-${Math.floor(4100 + Math.random() * 800)}`,
        title: `${matchedProduct.name} (${matchedProduct.packOptions[0]?.weightText ?? '1 kg'})`,
        productId: matchedProduct.id,
        productTitle: matchedProduct.name,
        shopId: matchedProduct.shopId,
        shopName: matchedProduct.shopName,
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
    const apiResponse = await requestJson<ApiResponse<GroupDeal>>('/groups', {
      method: 'POST',
      body: payload,
      token,
    });
    return apiResponse.data;
  },

  async fetchDealShareInvite(dealId: string, token?: string) {
    const apiResponse = await requestJson<
      ApiResponse<{
        campaignId: string;
        campaignCode: string;
        shareUrl: string;
        qrDataUrl: string;
      }>
    >(`/groups/${dealId}/share`, { token });
    return apiResponse.data;
  },

  async placeMultiShopOrder(
    payload: PlaceOrderRequest,
    token?: string
  ): Promise<PlaceOrderOutcome> {
    if (appEnv.useMockData) {
      return {
        requiresRazorpayPayment: false,
        order: {
          id: `ord-${Date.now()}`,
          orderNumber: `#AB-${Math.floor(8510 + Math.random() * 400)}`,
          shopSummary: `${payload.shopIds?.length ?? 1} local shops`,
          itemsSummary: 'Combined multi-shop checkout',
          totalAmount: 640,
          savingsAmount: 40,
          status: 'Confirmed',
          placedAtText: 'Just now',
          paymentLabel: `Paid (${payload.paymentMethod})`,
          isGroupOrder: true,
        },
      };
    }

    const checkoutResponse = await requestJson<ApiResponse<CheckoutResponsePayload>>(
      '/orders/checkout',
      {
        method: 'POST',
        body: payload,
        token,
      }
    );

    const created = checkoutResponse.data;
    const isOnlineGateway = payload.paymentMethod !== 'COD';
    let requiresRazorpayPayment = false;
    let checkoutUrl: string | undefined;

    if (isOnlineGateway && created.gatewayOrder?.mode === 'sandbox' && token) {
      const sbxProof = await requestJson<
        ApiResponse<{
          razorpayOrderId: string;
          razorpayPaymentId: string;
          razorpaySignature: string;
        }>
      >('/payments/sandbox-authorize', {
        method: 'POST',
        body: { orderId: created.order._id },
        token,
      });

      await requestJson('/payments/verify', {
        method: 'POST',
        body: { orderId: created.order._id, ...sbxProof.data },
        token,
      });
    } else if (isOnlineGateway && created.gatewayOrder?.mode === 'live' && token) {
      const session = await this.createRazorpayCheckoutSession(created.order._id, token);
      if (!session.alreadyCaptured && session.checkoutPath) {
        requiresRazorpayPayment = true;
        checkoutUrl = `${appEnv.apiBaseUrl}${session.checkoutPath}`;
      }
    }

    const ordersList = await requestJson<ApiResponse<CustomerOrderRecord[]>>('/orders', {
      token,
    });
    const matched = ordersList.data.find((entry) => entry.id === created.order._id);
    if (matched) {
      return {
        order: matched,
        requiresRazorpayPayment:
          requiresRazorpayPayment || matched.rawStatus === 'PENDING_PAYMENT',
        checkoutUrl,
      };
    }

    const isPendingOnline = isOnlineGateway && requiresRazorpayPayment;
    return {
      requiresRazorpayPayment: isPendingOnline,
      checkoutUrl,
      order: {
        id: created.order._id,
        orderNumber: created.order.orderNumber,
        shopSummary: 'Local Kirana',
        itemsSummary: 'Combined multi-shop checkout',
        totalAmount: created.order.payableTotal,
        savingsAmount: created.order.groupSavingsAmount,
        status: isPendingOnline ? 'Pending Payment' : 'Confirmed',
        rawStatus: isPendingOnline ? 'PENDING_PAYMENT' : created.order.overallStatus,
        paymentMethod: payload.paymentMethod,
        paymentStatus: isPendingOnline ? 'PENDING' : 'CAPTURED',
        placedAtText: 'Just now',
        paymentLabel:
          payload.paymentMethod === 'COD'
            ? 'COD'
            : isPendingOnline
              ? `Payment Pending (${payload.paymentMethod})`
              : `Paid (${payload.paymentMethod})`,
        isGroupOrder: created.order.isGroupOrder,
      },
    };
  },

  async createRazorpayCheckoutSession(
    orderId: string,
    token: string
  ): Promise<RazorpayCheckoutSessionPayload> {
    const apiResponse = await requestJson<ApiResponse<RazorpayCheckoutSessionPayload>>(
      '/payments/checkout-session',
      {
        method: 'POST',
        body: { orderId },
        token,
      }
    );
    return apiResponse.data;
  },

  async fetchOrderPaymentStatus(
    orderId: string,
    token: string
  ): Promise<OrderPaymentStatusPayload> {
    const apiResponse = await requestJson<ApiResponse<OrderPaymentStatusPayload>>(
      `/payments/orders/${orderId}/status`,
      { token }
    );
    return apiResponse.data;
  },

  async fetchOrderDetails(
    orderId: string,
    token: string
  ): Promise<CustomerOrderDetailPayload> {
    const apiResponse = await requestJson<ApiResponse<CustomerOrderDetailPayload>>(
      `/orders/${orderId}`,
      { token }
    );
    return apiResponse.data;
  },

  async issueHandoverQr(packageId: string, token: string) {
    const apiResponse = await requestJson<
      ApiResponse<{
        packageId: string;
        packageCode: string;
        purpose: 'HANDOVER';
        token: string;
        qrDataUrl: string;
        expiresAt: string;
      }>
    >(`/qr/package/${packageId}/issue`, {
      method: 'POST',
      body: { purpose: 'HANDOVER' },
      token,
    });
    return apiResponse.data;
  },

  async fetchOrders(token: string): Promise<CustomerOrderRecord[]> {
    if (appEnv.useMockData) return customerOrdersSeed;
    const apiResponse = await requestJson<ApiResponse<CustomerOrderRecord[]>>('/orders', {
      token,
    });
    return apiResponse.data;
  },

  async reorderOrder(orderId: string, token: string): Promise<ServerCartResponse> {
    const apiResponse = await requestJson<ApiResponse<ServerCartResponse>>(
      `/orders/${orderId}/reorder`,
      { method: 'POST', token }
    );
    return apiResponse.data;
  },

  async cancelOrder(orderId: string, reason: string, token: string): Promise<void> {
    await requestJson(`/orders/${orderId}/cancel`, {
      method: 'POST',
      body: { reason },
      token,
    });
  },

  async fetchNotifications(token: string) {
    const apiResponse = await requestJson<
      ApiResponse<{ _id: string; title: string; body: string; category: string }[]>
    >('/notifications', { token });
    return apiResponse.data;
  },

  async reverseGeocode(latitude: number, longitude: number): Promise<ReverseGeocodedAddress> {
    if (appEnv.useMockData) {
      return {
        formattedAddress: '100 Feet Road, Indiranagar, Bengaluru 560038',
        street: '100 Feet Road',
        area: 'Indiranagar',
        city: 'Bengaluru',
        state: 'Karnataka',
        pinCode: '560038',
        buildingHint: 'Green Park Residency',
        latitude,
        longitude,
        source: 'coordinate-fallback',
      };
    }

    const query = `lat=${encodeURIComponent(String(latitude))}&lng=${encodeURIComponent(String(longitude))}`;
    const apiResponse = await requestJson<ApiResponse<ReverseGeocodedAddress>>(
      `/customers/maps/reverse-geocode?${query}`
    );
    return apiResponse.data;
  },

  async lookupPinCode(pinCode: string): Promise<PinCodeLookupResponse> {
    const cleanPin = pinCode.replace(/\D/g, '').slice(0, 6);
    if (appEnv.useMockData) {
      if (cleanPin === '560038') {
        return {
          pinCode: cleanPin,
          found: true,
          area: 'Indiranagar',
          areaSuggestions: ['Indiranagar', 'HAL 2nd Stage'],
          city: 'Bengaluru',
          state: 'Karnataka',
          source: 'pincode-directory',
        };
      }
      return {
        pinCode: cleanPin,
        found: false,
        area: '',
        areaSuggestions: [],
        city: '',
        state: '',
        source: 'not-found',
      };
    }

    const apiResponse = await requestJson<ApiResponse<PinCodeLookupResponse>>(
      `/customers/maps/pincode?pinCode=${encodeURIComponent(cleanPin)}`
    );
    return apiResponse.data;
  },

  async fetchAddresses(token: string): Promise<CustomerSavedAddress[]> {
    const apiResponse = await requestJson<ApiResponse<CustomerSavedAddress[]>>(
      '/customers/addresses',
      { token }
    );
    return apiResponse.data;
  },

  async createAddress(
    payload: CreateCustomerAddressRequest,
    token: string
  ): Promise<CustomerSavedAddress> {
    const apiResponse = await requestJson<ApiResponse<CustomerSavedAddress>>(
      '/customers/addresses',
      {
        method: 'POST',
        body: payload,
        token,
      }
    );
    return apiResponse.data;
  },

  async setDefaultAddress(addressId: string, token: string): Promise<CustomerSavedAddress> {
    const apiResponse = await requestJson<ApiResponse<CustomerSavedAddress>>(
      `/customers/addresses/${addressId}/default`,
      {
        method: 'PATCH',
        token,
      }
    );
    return apiResponse.data;
  },
};
