import { create } from 'zustand';
import {
  customerOrdersSeed,
  groupDealsSeed,
  initialCartItemsSeed,
  nearbyShopsSeed,
  productsSeed,
} from '@/mocks/customerSeed';
import type {
  CartItem,
  CartShopGroup,
  CustomerOrderRecord,
  GroupDeal,
  ProductItem,
} from '@/types/domain';
import { formatInitials } from '@/utils/formatters';

interface BillSummary {
  regularSubtotal: number;
  groupSavings: number;
  deliveryFee: number;
  finalTotal: number;
  shopCount: number;
  totalItemsCount: number;
}

interface CreateGroupInput {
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
  createGroupDeal: (input: CreateGroupInput) => GroupDeal;
  checkoutMultiShopCart: (paymentMethod: 'UPI' | 'Card' | 'COD') => CustomerOrderRecord;
  getGroupedCart: () => CartShopGroup[];
  getBillSummary: () => BillSummary;
}

const DELIVERY_FEE = 15;

export const useCustomerStore = create<CustomerState>((set, get) => ({
  products: productsSeed,
  groupDeals: groupDealsSeed,
  cartItems: initialCartItemsSeed,
  orders: customerOrdersSeed,
  selectedCategoryId: 'rice',
  searchQuery: '',

  setSelectedCategory: (categoryId) => set({ selectedCategoryId: categoryId }),
  setSearchQuery: (query) => set({ searchQuery: query }),

  addToCart: (incoming) =>
    set((state) => {
      const existing = state.cartItems.find(
        (item) =>
          item.productId === incoming.productId &&
          item.shopId === incoming.shopId &&
          item.isGroupDeal === incoming.isGroupDeal
      );
      if (existing) {
        return {
          cartItems: state.cartItems.map((item) =>
            item.id === existing.id
              ? { ...item, quantity: item.quantity + incoming.quantity }
              : item
          ),
        };
      }
      return {
        cartItems: [
          ...state.cartItems,
          { ...incoming, id: `cart-${Date.now()}-${Math.random().toString(36).slice(2, 6)}` },
        ],
      };
    }),

  incrementCartItem: (cartItemId) =>
    set((state) => ({
      cartItems: state.cartItems.map((item) =>
        item.id === cartItemId ? { ...item, quantity: item.quantity + 1 } : item
      ),
    })),

  decrementCartItem: (cartItemId) =>
    set((state) => ({
      cartItems: state.cartItems
        .map((item) =>
          item.id === cartItemId ? { ...item, quantity: item.quantity - 1 } : item
        )
        .filter((item) => item.quantity > 0),
    })),

  reorderLastOrder: () =>
    set((state) => {
      const milk = productsSeed.find((item) => item.id === 'prod-amul-milk');
      if (!milk) return state;
      const hasMilk = state.cartItems.some((item) => item.productId === milk.id);
      if (hasMilk) return state;
      return {
        cartItems: [
          ...state.cartItems,
          {
            id: `cart-reorder-${Date.now()}`,
            productId: milk.id,
            shopId: milk.shopId,
            name: milk.name,
            unitDetail: `2 packets × ₹${milk.price}`,
            unitPrice: milk.price,
            regularUnitPrice: milk.price,
            quantity: 2,
            isGroupDeal: false,
            imageKey: milk.imageKey,
          },
        ],
      };
    }),

  joinGroupDeal: (dealId, quantity, userName = 'Sahil Verma', flatLabel = 'Flat 402') =>
    set((state) => {
      const targetDeal = state.groupDeals.find((d) => d.id === dealId);
      if (!targetDeal) return state;

      const updatedDeals = state.groupDeals.map((deal) => {
        if (deal.id !== dealId) return deal;
        const nextTotal = deal.currentQuantity + quantity;
        const matchedTier = [...deal.tiers]
          .reverse()
          .find((tier) => nextTotal >= tier.minQuantity);
        const nextPrice = matchedTier ? matchedTier.pricePerUnit : deal.currentPrice;

        const existingYou = deal.participants.find((p) => p.isCurrentUser);
        const updatedParticipants = existingYou
          ? deal.participants.map((p) =>
              p.isCurrentUser
                ? {
                    ...p,
                    quantity: p.quantity + quantity,
                    flatLabel: `${flatLabel} • Joined`,
                    joinedAgoText: 'Just now',
                  }
                : p
            )
          : [
              ...deal.participants,
              {
                id: `part-${Date.now()}`,
                name: `${userName} (You)`,
                initials: formatInitials(userName),
                flatLabel: `${flatLabel} • Joined`,
                joinedAgoText: 'Just now',
                quantity,
                unit: deal.unitLabel,
                isCurrentUser: true,
              },
            ];

        return {
          ...deal,
          currentQuantity: nextTotal,
          currentPrice: nextPrice,
          participantsCount: existingYou ? deal.participantsCount : deal.participantsCount + 1,
          joinedByCurrentUser: true,
          userCommittedQuantity: deal.userCommittedQuantity + quantity,
          participants: updatedParticipants,
        };
      });

      const matchedExistingCart = state.cartItems.find(
        (item) => item.productId === targetDeal.productId && item.isGroupDeal
      );

      const updatedCart = matchedExistingCart
        ? state.cartItems.map((item) =>
            item.id === matchedExistingCart.id
              ? { ...item, quantity: item.quantity + quantity }
              : item
          )
        : [
            ...state.cartItems,
            {
              id: `cart-grp-${Date.now()}`,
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

      return { groupDeals: updatedDeals, cartItems: updatedCart };
    }),

  createGroupDeal: (input) => {
    const product =
      get().products.find((p) => p.id === input.productId) ?? get().products[0];
    const baseDeal = get().groupDeals[0];
    const newDeal: GroupDeal = {
      id: `deal-${Date.now()}`,
      campaignCode: `#GRP-${Math.floor(4100 + Math.random() * 800)}`,
      title: `${product.name} (${product.packOptions[0]?.weightText ?? '1 kg'})`,
      productId: product.id,
      productTitle: `${product.name} (${product.packOptions[0]?.weightText ?? '1 kg'})`,
      shopId: product.shopId,
      shopName: product.shopName,
      distanceKm: 0.4,
      shopRating: 4.8,
      imageKey: product.imageKey,
      unitLabel: product.unitLabel,
      currentQuantity: input.initialQuantity,
      targetQuantity: input.targetQuantity,
      participantsCount: 1,
      timeRemainingText: '06h 00m left',
      currentPrice: product.discountTiers[1]?.pricePerUnit ?? product.price,
      regularPrice: product.mrp,
      nextTierPrice:
        product.discountTiers[product.discountTiers.length - 1]?.pricePerUnit ??
        Math.max(10, product.price - 10),
      nextTierThresholdText: `Next tier at ${input.targetQuantity} ${product.unitLabel}`,
      creatorName: input.creatorName,
      creatorInitials: formatInitials(input.creatorName),
      creatorBuilding: input.buildingName,
      tiers: product.discountTiers.length > 0 ? product.discountTiers : baseDeal.tiers,
      isNearby: true,
      joinedByCurrentUser: true,
      userCommittedQuantity: input.initialQuantity,
      createdByCurrentUser: true,
      participants: [
        {
          id: `creator-${Date.now()}`,
          name: `${input.creatorName} (Creator)`,
          initials: formatInitials(input.creatorName),
          flatLabel: 'Flat 402 • Just now',
          joinedAgoText: 'Just now',
          quantity: input.initialQuantity,
          unit: product.unitLabel,
          isCreator: true,
          isCurrentUser: true,
        },
      ],
    };

    set((state) => ({
      groupDeals: [newDeal, ...state.groupDeals],
    }));

    return newDeal;
  },

  checkoutMultiShopCart: (paymentMethod) => {
    const summary = get().getBillSummary();
    const grouped = get().getGroupedCart();
    const newOrder: CustomerOrderRecord = {
      id: `ord-${Date.now()}`,
      orderNumber: `#AB-${Math.floor(8510 + Math.random() * 400)}`,
      shopSummary: grouped.map((g) => g.shopName).join(' + ') || 'Sharma Grocery',
      itemsSummary: `${summary.totalItemsCount} items across ${summary.shopCount} shops`,
      totalAmount: summary.finalTotal,
      savingsAmount: summary.groupSavings,
      status: 'Confirmed',
      placedAtText: 'Just now',
      paymentLabel: `Paid (${paymentMethod})`,
      isGroupOrder: get().cartItems.some((item) => item.isGroupDeal),
    };

    set((state) => ({
      orders: [newOrder, ...state.orders],
      cartItems: [],
    }));

    return newOrder;
  },

  getGroupedCart: () => {
    const { cartItems } = get();
    const shopMap = new Map<string, CartItem[]>();
    for (const item of cartItems) {
      const existing = shopMap.get(item.shopId) ?? [];
      existing.push(item);
      shopMap.set(item.shopId, existing);
    }

    const groups: CartShopGroup[] = [];
    let packageIndex = 1;
    for (const [shopId, items] of shopMap.entries()) {
      const shopMeta = nearbyShopsSeed.find((s) => s.id === shopId);
      groups.push({
        shopId,
        shopName: shopMeta?.name ?? 'Local Kirana',
        distanceKm: shopMeta?.distanceKm ?? 0.5,
        packageLabel: `Package #${packageIndex}`,
        items,
      });
      packageIndex += 1;
    }
    return groups;
  },

  getBillSummary: () => {
    const { cartItems } = get();
    if (cartItems.length === 0) {
      return {
        regularSubtotal: 0,
        groupSavings: 0,
        deliveryFee: 0,
        finalTotal: 0,
        shopCount: 0,
        totalItemsCount: 0,
      };
    }

    let regularSubtotal = 0;
    let discountedSubtotal = 0;
    const uniqueShops = new Set<string>();

    for (const item of cartItems) {
      uniqueShops.add(item.shopId);
      const regularUnit = item.regularUnitPrice ?? item.unitPrice;
      regularSubtotal += regularUnit * item.quantity;
      discountedSubtotal += item.unitPrice * item.quantity;
    }

    const groupSavings = Math.max(0, regularSubtotal - discountedSubtotal);
    return {
      regularSubtotal,
      groupSavings,
      deliveryFee: DELIVERY_FEE,
      finalTotal: discountedSubtotal + DELIVERY_FEE,
      shopCount: uniqueShops.size,
      totalItemsCount: cartItems.length,
    };
  },
}));
