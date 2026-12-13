import { create } from 'zustand';
import {
  applyGroupDealContribution,
  buildGroupDealRecord,
} from '@/features/customer/utils/groupDealTiers';
import {
  type CartBillSummary,
  calculateCartBillSummary,
  groupCartItemsByShop,
} from '@/features/customer/utils/cartPricing';
import { customerOrdersSeed, initialCartItemsSeed } from '@/mocks/customer/cartAndOrdersSeed';
import { nearbyShopsSeed } from '@/mocks/customer/categoriesAndShopsSeed';
import { groupDealsSeed } from '@/mocks/customer/groupDealsSeed';
import { productsSeed } from '@/mocks/customer/productsCatalogSeed';
import type {
  CartItem,
  CartShopGroup,
  CustomerOrderRecord,
  GroupDeal,
  ProductItem,
} from '@/types/domain';

interface CreateGroupDealInput {
  productId: string;
  targetQuantity: number;
  initialQuantity: number;
  buildingName: string;
  creatorName: string;
}

interface CustomerState {
  products: ProductItem[];
  groupDeals: GroupDeal[];
  cartItems: CartItem[];
  orders: CustomerOrderRecord[];
  selectedCategoryId: string;
  searchQuery: string;
  setSelectedCategory: (categoryId: string) => void;
  setSearchQuery: (query: string) => void;
  addToCart: (item: Omit<CartItem, 'id'>) => void;
  incrementCartItem: (cartItemId: string) => void;
  decrementCartItem: (cartItemId: string) => void;
  reorderLastOrder: () => void;
  joinGroupDeal: (dealId: string, quantity: number, userName?: string, flatLabel?: string) => void;
  createGroupDeal: (input: CreateGroupDealInput) => GroupDeal;
  checkoutMultiShopCart: (paymentMethod: 'UPI' | 'Card' | 'COD') => CustomerOrderRecord;
  getGroupedCart: () => CartShopGroup[];
  getBillSummary: () => CartBillSummary;
}

export const useCustomerStore = create<CustomerState>((set, get) => ({
  products: productsSeed,
  groupDeals: groupDealsSeed,
  cartItems: initialCartItemsSeed,
  orders: customerOrdersSeed,
  selectedCategoryId: 'rice',
  searchQuery: '',

  setSelectedCategory: (categoryId) => set({ selectedCategoryId: categoryId }),
  setSearchQuery: (query) => set({ searchQuery: query }),

  addToCart: (incomingItem) =>
    set((state) => {
      const matchingItem = state.cartItems.find(
        (cartItem) =>
          cartItem.productId === incomingItem.productId &&
          cartItem.shopId === incomingItem.shopId &&
          cartItem.isGroupDeal === incomingItem.isGroupDeal
      );
      if (matchingItem) {
        return {
          cartItems: state.cartItems.map((cartItem) =>
            cartItem.id === matchingItem.id
              ? { ...cartItem, quantity: cartItem.quantity + incomingItem.quantity }
              : cartItem
          ),
        };
      }
      return {
        cartItems: [
          ...state.cartItems,
          {
            ...incomingItem,
            id: `cart-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          },
        ],
      };
    }),

  incrementCartItem: (cartItemId) =>
    set((state) => ({
      cartItems: state.cartItems.map((cartItem) =>
        cartItem.id === cartItemId ? { ...cartItem, quantity: cartItem.quantity + 1 } : cartItem
      ),
    })),

  decrementCartItem: (cartItemId) =>
    set((state) => ({
      cartItems: state.cartItems
        .map((cartItem) =>
          cartItem.id === cartItemId ? { ...cartItem, quantity: cartItem.quantity - 1 } : cartItem
        )
        .filter((cartItem) => cartItem.quantity > 0),
    })),

  reorderLastOrder: () =>
    set((state) => {
      const stapleMilk = state.products.find((product) => product.id === 'prod-amul-milk');
      if (!stapleMilk) return state;
      const alreadyInCart = state.cartItems.some(
        (cartItem) => cartItem.productId === stapleMilk.id
      );
      if (alreadyInCart) return state;

      return {
        cartItems: [
          ...state.cartItems,
          {
            id: `cart-reorder-${Date.now()}`,
            productId: stapleMilk.id,
            shopId: stapleMilk.shopId,
            name: stapleMilk.name,
            unitDetail: `2 packets × ₹${stapleMilk.price}`,
            unitPrice: stapleMilk.price,
            regularUnitPrice: stapleMilk.price,
            quantity: 2,
            isGroupDeal: false,
            imageKey: stapleMilk.imageKey,
          },
        ],
      };
    }),

  joinGroupDeal: (dealId, quantity, userName = 'Sahil Verma', flatLabel = 'Flat 402') =>
    set((state) => {
      const targetDeal = state.groupDeals.find((deal) => deal.id === dealId);
      if (!targetDeal) return state;

      const updatedDeals = state.groupDeals.map((deal) =>
        deal.id === dealId
          ? applyGroupDealContribution(deal, quantity, userName, flatLabel)
          : deal
      );

      const existingGroupCartItem = state.cartItems.find(
        (cartItem) => cartItem.productId === targetDeal.productId && cartItem.isGroupDeal
      );

      const updatedCartItems = existingGroupCartItem
        ? state.cartItems.map((cartItem) =>
            cartItem.id === existingGroupCartItem.id
              ? { ...cartItem, quantity: cartItem.quantity + quantity }
              : cartItem
          )
        : [
            ...state.cartItems,
            {
              id: `cart-group-${Date.now()}`,
              productId: targetDeal.productId,
              shopId: targetDeal.shopId,
              name: targetDeal.productTitle,
              unitDetail: `${quantity} ${targetDeal.unitLabel} × ₹${targetDeal.currentPrice}`,
              unitPrice: targetDeal.currentPrice,
              regularUnitPrice: targetDeal.regularPrice,
              quantity,
              isGroupDeal: true,
              imageKey: targetDeal.imageKey,
            },
          ];

      return { groupDeals: updatedDeals, cartItems: updatedCartItems };
    }),

  createGroupDeal: (input) => {
    const selectedProduct =
      get().products.find((product) => product.id === input.productId) ?? get().products[0];
    const fallbackDeal = get().groupDeals[0];
    const createdDeal = buildGroupDealRecord({
      product: selectedProduct,
      targetQuantity: input.targetQuantity,
      initialQuantity: input.initialQuantity,
      buildingName: input.buildingName,
      creatorName: input.creatorName,
      fallbackTiers: fallbackDeal.tiers,
    });

    set((state) => ({
      groupDeals: [createdDeal, ...state.groupDeals],
    }));

    return createdDeal;
  },

  checkoutMultiShopCart: (paymentMethod) => {
    const billSummary = get().getBillSummary();
    const shopGroups = get().getGroupedCart();
    const placedOrder: CustomerOrderRecord = {
      id: `order-${Date.now()}`,
      orderNumber: `#AB-${Math.floor(8510 + Math.random() * 400)}`,
      shopSummary: shopGroups.map((shopGroup) => shopGroup.shopName).join(' + ') || 'Sharma Grocery',
      itemsSummary: `${billSummary.totalItemsCount} items across ${billSummary.shopCount} shops`,
      totalAmount: billSummary.finalTotal,
      savingsAmount: billSummary.groupSavings,
      status: 'Confirmed',
      placedAtText: 'Just now',
      paymentLabel: `Paid (${paymentMethod})`,
      isGroupOrder: get().cartItems.some((cartItem) => cartItem.isGroupDeal),
    };

    set((state) => ({
      orders: [placedOrder, ...state.orders],
      cartItems: [],
    }));

    return placedOrder;
  },

  getGroupedCart: () => groupCartItemsByShop(get().cartItems, nearbyShopsSeed),
  getBillSummary: () => calculateCartBillSummary(get().cartItems),
}));
