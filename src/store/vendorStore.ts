import { create } from 'zustand';
import { appEnv } from '@/constants/env';
import { customerService } from '@/services/customerService';
import { vendorService } from '@/services/vendorService';
import { useSessionStore } from '@/store/sessionStore';
import type {
  GroupDeal,
  VendorInventoryItem,
  VendorOrder,
  VendorOrderStatus,
  VendorTransaction,
} from '@/types/domain';

interface AddProductInput {
  name: string;
  category: string;
  packSize: string;
  price: number;
  stockCount: number;
  stockUnit: string;
  groupTargetQuantity?: number;
  groupDiscountPercent?: number;
}

interface CreateDealInput {
  productId: string;
  targetQuantity: number;
  tierPrice: number;
  regularPrice: number;
}

interface VendorState {
  isShopOpen: boolean;
  todaySales: number;
  availableBalance: number;
  pendingSettlement: number;
  totalRevenue: number;
  orders: VendorOrder[];
  products: VendorInventoryItem[];
  deals: GroupDeal[];
  hourlySales: { label: string; value: number; color: string }[];
  transactions: VendorTransaction[];
  customCategories: string[];
  isLoading: boolean;
  syncError: string | null;
  hydrateVendorWorkspace: (token?: string) => Promise<void>;
  toggleShopOpen: () => void;
  updateOrderStatus: (orderId: string, status: VendorOrderStatus) => void;
  rejectOrder: (orderId: string) => void;
  addProduct: (input: AddProductInput) => Promise<void>;
  addVendorCategory: (categoryName: string) => Promise<void>;
  restockProduct: (productId: string, extraUnits: number) => void;
  updateProductPrice: (productId: string, price: number, stockCount: number, imageUrl?: string) => void;
  createDeal: (input: CreateDealInput) => Promise<void>;
  withdrawBalance: () => void;
}

function getToken(): string | undefined {
  return useSessionStore.getState().session?.token;
}

export const useVendorStore = create<VendorState>((set, get) => ({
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
  customCategories: ['Rice & Grains', 'Atta & Flour', 'Daal & Pulses', 'Oil & Ghee', 'Dairy & Fresh', 'Snacks & Spices'],
  isLoading: false,
  syncError: null,

  hydrateVendorWorkspace: async (explicitToken) => {
    const token = explicitToken ?? getToken();
    set({ isLoading: true, syncError: null });
    try {
      const snapshot = await vendorService.fetchDashboard(token);
      set({
        isShopOpen: snapshot.isShopOpen ?? true,
        todaySales: snapshot.todaySales ?? 0,
        availableBalance: snapshot.availableBalance ?? 0,
        pendingSettlement: snapshot.pendingSettlement ?? 0,
        totalRevenue: snapshot.totalRevenue ?? 0,
        orders: snapshot.orders ?? [],
        products: snapshot.products ?? [],
        deals: snapshot.deals ?? [],
        hourlySales: snapshot.hourlySales ?? [],
        transactions: snapshot.transactions ?? [],
        isLoading: false,
      });
    } catch (error) {
      set({
        isLoading: false,
        syncError: error instanceof Error ? error.message : 'Unable to sync vendor dashboard',
      });
    }
  },

  toggleShopOpen: () => {
    const activeProcessingOrder = get().orders.find(
      (order) => order.status === 'new' || order.status === 'preparing' || order.status === 'ready'
    );
    if (get().isShopOpen && activeProcessingOrder) {
      set({
        syncError:
          'You cannot set your shop status to Closed while you have active processing orders. Complete handover or cancel current orders first.',
      });
      return;
    }

    const nextOpenState = !get().isShopOpen;
    set({ isShopOpen: nextOpenState, syncError: null });
    const token = getToken();
    if (!appEnv.useMockData && token) {
      vendorService.toggleShopOpen(nextOpenState, token).catch((error) => {
        set({
          isShopOpen: !nextOpenState,
          syncError: error instanceof Error ? error.message : 'Shop availability update failed',
        });
      });
    }
  },

  updateOrderStatus: (orderId, status) => {
    const previousOrders = get().orders;
    set((state) => ({
      syncError: null,
      orders: state.orders.map((order) =>
        order.id === orderId ? { ...order, status } : order
      ),
    }));
    const targetOrder = previousOrders.find((order) => order.id === orderId);
    const shopOrderIds = targetOrder?.shopOrderIds?.length
      ? targetOrder.shopOrderIds
      : [orderId];
    const token = getToken();
    if (!appEnv.useMockData && token) {
      void Promise.all(
        shopOrderIds.map((shopOrderId) => vendorService.updateOrderStatus(shopOrderId, status, token))
      )
        .then(() => get().hydrateVendorWorkspace(token))
        .catch((error) => {
          set({
            orders: previousOrders,
            syncError: error instanceof Error ? error.message : 'Order update failed',
          });
        });
    }
  },

  rejectOrder: (orderId) => {
    const previousOrders = get().orders;
    const targetOrder = previousOrders.find((order) => order.id === orderId);
    const shopOrderIds = targetOrder?.shopOrderIds?.length
      ? targetOrder.shopOrderIds
      : [orderId];
    set((state) => ({
      syncError: null,
      orders: state.orders.filter((order) => order.id !== orderId),
    }));
    const token = getToken();
    if (!appEnv.useMockData && token) {
      void Promise.all(
        shopOrderIds.map((shopOrderId) =>
          vendorService.rejectOrder(shopOrderId, 'Out of stock at shop counter', token)
        )
      )
        .then(() => get().hydrateVendorWorkspace(token))
        .catch((error) => {
          set({
            orders: previousOrders,
            syncError: error instanceof Error ? error.message : 'Unable to reject order',
          });
        });
    }
  },

  addProduct: async (input) => {
    const token = getToken();
    if (!appEnv.useMockData && token) {
      const saved = await vendorService.saveProduct(input, token);
      set((state) => ({ products: [saved, ...state.products] }));
      return;
    }

    set((state) => ({
      products: [
        {
          id: `vp-${Date.now()}`,
          name: input.name,
          category: input.category,
          packSize: input.packSize,
          stockCount: input.stockCount,
          stockUnit: input.stockUnit,
          price: input.price,
          isLowStock: input.stockCount <= 10,
          isActive: true,
          imageKey: 'basmatiRice',
          groupTargetQuantity: input.groupTargetQuantity,
          groupDiscountPercent: input.groupDiscountPercent,
        },
        ...state.products,
      ],
    }));
  },

  addVendorCategory: async (categoryName: string) => {
    const trimmed = categoryName.trim();
    if (!trimmed) return;
    set((state) => {
      if (state.customCategories.includes(trimmed)) return state;
      return { customCategories: [trimmed, ...state.customCategories] };
    });
    const token = getToken();
    if (!appEnv.useMockData && token) {
      await vendorService.addCategory(trimmed, token);
    }
  },

  restockProduct: (productId, extraUnits) => {
    set((state) => ({
      products: state.products.map((inventoryItem) => {
        if (inventoryItem.id !== productId) return inventoryItem;
        const nextStock = inventoryItem.stockCount + extraUnits;
        return {
          ...inventoryItem,
          stockCount: nextStock,
          isLowStock: nextStock <= 10,
        };
      }),
    }));
    const token = getToken();
    if (!appEnv.useMockData && token) {
      vendorService.adjustInventory(productId, extraUnits, token).catch(() => {});
    }
  },

  updateProductPrice: (productId, price, stockCount, imageUrl) => {
    set((state) => ({
      products: state.products.map((inventoryItem) =>
        inventoryItem.id === productId
          ? {
              ...inventoryItem,
              price,
              stockCount,
              isLowStock: stockCount <= 10,
              ...(imageUrl ? { imageUrl } : {}),
            }
          : inventoryItem
      ),
    }));
    const token = getToken();
    if (!appEnv.useMockData && token) {
      vendorService
        .updateProduct(productId, { price, stockCount, imageUrl }, token)
        .then(() => {
          void get().hydrateVendorWorkspace(token);
        })
        .catch(() => {});
    }
  },

  createDeal: async (input) => {
    const token = getToken();
    const selectedProduct =
      get().products.find((product) => product.id === input.productId) ?? get().products[0];
    const session = useSessionStore.getState().session;
    const buildingName =
      session?.buildingName ?? session?.shopName ?? session?.fullName ?? 'Local Building';
    if (!appEnv.useMockData && token && selectedProduct) {
      const created = await customerService.createGroupDeal(
        {
          productId: selectedProduct.id,
          targetQuantity: input.targetQuantity,
          initialQuantity: 1,
          buildingName,
          tiers: [
            {
              rangeLabel: `1–${input.targetQuantity - 1}`,
              minQuantity: 1,
              maxQuantity: input.targetQuantity - 1,
              pricePerUnit: input.regularPrice,
            },
            {
              rangeLabel: `${input.targetQuantity}+`,
              minQuantity: input.targetQuantity,
              pricePerUnit: input.tierPrice,
            },
          ],
        },
        token
      );
      set((state) => ({ deals: [created, ...state.deals] }));
      return;
    }

    const product = selectedProduct;
    set((state) => {
      const nextDeal: GroupDeal = {
        id: `vdeal-${Date.now()}`,
        campaignCode: `#GRP-${Math.floor(4150 + Math.random() * 500)}`,
        title: product ? `${product.name} (${product.packSize})` : 'Group Deal',
        productId: product?.id ?? 'p-1',
        productTitle: product?.name ?? 'Group Deal',
        shopId: 's-1',
        shopName: session?.shopName ?? 'Vendor Shop',
        distanceKm: 0.5,
        shopRating: 4.8,
        imageKey: 'basmatiRice',
        unitLabel: product?.stockUnit ?? 'kg',
        currentQuantity: 1,
        targetQuantity: input.targetQuantity,
        participantsCount: 1,
        timeRemainingText: '06h 00m left',
        currentPrice: input.tierPrice,
        regularPrice: input.regularPrice,
        nextTierPrice: input.tierPrice,
        nextTierThresholdText: `Target: ₹${input.tierPrice}`,
        creatorName: session?.fullName ?? 'Shop Owner',
        creatorInitials: 'SO',
        creatorBuilding: buildingName,
        tiers: [
          {
            id: 't1',
            minQuantity: 1,
            maxQuantity: input.targetQuantity - 1,
            pricePerUnit: input.regularPrice,
            rangeLabel: `1–${input.targetQuantity - 1}`,
          },
          {
            id: 't2',
            minQuantity: input.targetQuantity,
            pricePerUnit: input.tierPrice,
            rangeLabel: `${input.targetQuantity}+`,
          },
        ],
        participants: [],
        isNearby: true,
        joinedByCurrentUser: false,
        userCommittedQuantity: 0,
        createdByCurrentUser: true,
      };
      return { deals: [nextDeal, ...state.deals] };
    });
  },

  withdrawBalance: () => {
    const withdrawn = get().availableBalance;
    if (withdrawn <= 0) return;

    set((state) => ({
      availableBalance: 0,
      transactions: [
        {
          id: `vt-${Date.now()}`,
          title: 'Bank Payout • HDFC ••4821',
          subtitle: 'Just now • Requested',
          amount: -withdrawn,
        },
        ...state.transactions,
      ],
    }));

    const token = getToken();
    if (!appEnv.useMockData && token) {
      vendorService.withdrawBalance(token).catch(() => {});
    }
  },
}));
