import { create } from 'zustand';
import {
  vendorDealsSeed,
  vendorHourlySalesSeed,
  vendorOrdersSeed,
  vendorProductsSeed,
  vendorTransactionsSeed,
} from '@/mocks/vendorSeed';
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
  orders: VendorOrder[];
  products: VendorInventoryItem[];
  deals: GroupDeal[];
  hourlySales: typeof vendorHourlySalesSeed;
  transactions: VendorTransaction[];
  toggleShopOpen: () => void;
  updateOrderStatus: (orderId: string, status: VendorOrderStatus) => void;
  rejectOrder: (orderId: string) => void;
  addProduct: (input: AddProductInput) => void;
  restockProduct: (productId: string, extraUnits: number) => void;
  updateProductPrice: (productId: string, price: number, stockCount: number) => void;
  createDeal: (input: CreateDealInput) => void;
  withdrawBalance: () => void;
}

export const useVendorStore = create<VendorState>((set) => ({
  isShopOpen: true,
  todaySales: 18420,
  availableBalance: 42680,
  orders: vendorOrdersSeed,
  products: vendorProductsSeed,
  deals: vendorDealsSeed,
  hourlySales: vendorHourlySalesSeed,
  transactions: vendorTransactionsSeed,

  toggleShopOpen: () => set((state) => ({ isShopOpen: !state.isShopOpen })),

  updateOrderStatus: (orderId, status) =>
    set((state) => ({
      orders: state.orders.map((order) =>
        order.id === orderId ? { ...order, status } : order
      ),
    })),

  rejectOrder: (orderId) =>
    set((state) => ({
      orders: state.orders.filter((order) => order.id !== orderId),
    })),

  addProduct: (input) =>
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
    })),

  restockProduct: (productId, extraUnits) =>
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
    })),

  updateProductPrice: (productId, price, stockCount) =>
    set((state) => ({
      products: state.products.map((inventoryItem) =>
        inventoryItem.id === productId
          ? { ...inventoryItem, price, stockCount, isLowStock: stockCount <= 10 }
          : inventoryItem
      ),
    })),

  createDeal: (input) =>
    set((state) => {
      const template = state.deals[0];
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
    }),

  withdrawBalance: () =>
    set((state) => {
      if (state.availableBalance <= 0) return state;
      const withdrawn = state.availableBalance;
      return {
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
      };
    }),
}));
