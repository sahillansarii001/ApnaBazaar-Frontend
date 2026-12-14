import { create } from 'zustand';
import { appEnv } from '@/constants/env';
import {
  vendorDealsSeed,
  vendorHourlySalesSeed,
  vendorOrdersSeed,
  vendorProductsSeed,
  vendorTransactionsSeed,
} from '@/mocks/vendorSeed';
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
}

interface CreateDealInput {
  productName: string;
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
  hourlySales: typeof vendorHourlySalesSeed;
  transactions: VendorTransaction[];
  isLoading: boolean;
  syncError: string | null;
  hydrateVendorWorkspace: (token?: string) => Promise<void>;
  toggleShopOpen: () => void;
  updateOrderStatus: (orderId: string, status: VendorOrderStatus) => void;
  rejectOrder: (orderId: string) => void;
  addProduct: (input: AddProductInput) => Promise<void>;
  restockProduct: (productId: string, extraUnits: number) => void;
  updateProductPrice: (productId: string, price: number, stockCount: number) => void;
  createDeal: (input: CreateDealInput) => Promise<void>;
  withdrawBalance: () => void;
}

function getToken(): string | undefined {
  return useSessionStore.getState().session?.token;
}

export const useVendorStore = create<VendorState>((set, get) => ({
  isShopOpen: true,
  todaySales: 18420,
  availableBalance: 42680,
  pendingSettlement: 14210,
  totalRevenue: 148900,
  orders: appEnv.useMockData ? vendorOrdersSeed : [],
  products: appEnv.useMockData ? vendorProductsSeed : [],
  deals: appEnv.useMockData ? vendorDealsSeed : [],
  hourlySales: vendorHourlySalesSeed,
  transactions: appEnv.useMockData ? vendorTransactionsSeed : [],
  isLoading: false,
  syncError: null,

  hydrateVendorWorkspace: async (explicitToken) => {
    const token = explicitToken ?? getToken();
    set({ isLoading: true, syncError: null });
    try {
      const snapshot = await vendorService.fetchDashboard(token);
      set({
        isShopOpen: snapshot.isShopOpen ?? true,
        todaySales: snapshot.todaySales ?? 18420,
        availableBalance: snapshot.availableBalance ?? 42680,
        pendingSettlement: snapshot.pendingSettlement ?? 14210,
        totalRevenue: snapshot.totalRevenue ?? 148900,
        orders: snapshot.orders,
        products: snapshot.products,
        deals: snapshot.deals,
        hourlySales: snapshot.hourlySales,
        transactions: snapshot.transactions,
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
    const nextOpenState = !get().isShopOpen;
    set({ isShopOpen: nextOpenState });
    const token = getToken();
    if (!appEnv.useMockData && token) {
      vendorService.toggleShopOpen(nextOpenState, token).catch(() => {});
    }
  },

  updateOrderStatus: (orderId, status) => {
    set((state) => ({
      orders: state.orders.map((order) =>
        order.id === orderId ? { ...order, status } : order
      ),
    }));
    const token = getToken();
    if (!appEnv.useMockData && token) {
      vendorService.updateOrderStatus(orderId, status, token).catch((error) => {
        set({ syncError: error instanceof Error ? error.message : 'Order update failed' });
      });
    }
  },

  rejectOrder: (orderId) => {
    set((state) => ({
      orders: state.orders.filter((order) => order.id !== orderId),
    }));
    const token = getToken();
    if (!appEnv.useMockData && token) {
      vendorService.rejectOrder(orderId, 'Out of stock at shop counter', token).catch(() => {});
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
        },
        ...state.products,
      ],
    }));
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

  updateProductPrice: (productId, price, stockCount) => {
    set((state) => ({
      products: state.products.map((inventoryItem) =>
        inventoryItem.id === productId
          ? { ...inventoryItem, price, stockCount, isLowStock: stockCount <= 10 }
          : inventoryItem
      ),
    }));
    const token = getToken();
    if (!appEnv.useMockData && token) {
      vendorService.updateProduct(productId, { price, stockCount }, token).catch(() => {});
    }
  },

  createDeal: async (input) => {
    const token = getToken();
    const firstProductId = get().products[0]?.id;
    if (!appEnv.useMockData && token && firstProductId) {
      const created = await customerService.createGroupDeal(
        {
          productId: firstProductId,
          targetQuantity: input.targetQuantity,
          initialQuantity: 1,
          buildingName: 'Indiranagar Zone',
        },
        token
      );
      set((state) => ({ deals: [created, ...state.deals] }));
      return;
    }

    set((state) => {
      const template = state.deals[0];
      if (!template) return state;
      const nextDeal: GroupDeal = {
        ...template,
        id: `vdeal-${Date.now()}`,
        campaignCode: `#GRP-${Math.floor(4150 + Math.random() * 500)}`,
        title: input.productName,
        productTitle: input.productName,
        currentQuantity: 1,
        targetQuantity: input.targetQuantity,
        participantsCount: 1,
        timeRemainingText: '06h 00m left',
        currentPrice: input.tierPrice,
        regularPrice: input.regularPrice,
        nextTierPrice: Math.max(10, input.tierPrice - 4),
        nextTierThresholdText: `Next: ₹${Math.max(10, input.tierPrice - 4)}`,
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
