import { create } from 'zustand';
import { appEnv } from '@/constants/env';
import {
  type CartBillSummary,
  calculateCartBillSummary,
  groupCartItemsByShop,
} from '@/features/customer/utils/cartPricing';
import {
  applyGroupDealContribution,
  buildGroupDealRecord,
} from '@/features/customer/utils/groupDealTiers';
import {
  customerOrdersSeed,
  initialCartItemsSeed,
} from '@/mocks/customer/cartAndOrdersSeed';
import {
  customerCategories,
  nearbyShopsSeed,
} from '@/mocks/customer/categoriesAndShopsSeed';
import { groupDealsSeed } from '@/mocks/customer/groupDealsSeed';
import { productsSeed } from '@/mocks/customer/productsCatalogSeed';
import { customerService } from '@/services/customerService';
import { useSessionStore } from '@/store/sessionStore';
import type {
  CartItem,
  CartShopGroup,
  CustomerOrderRecord,
  GroupDeal,
  ProductCategory,
  ProductItem,
  ShopSummary,
} from '@/types/domain';

interface CreateGroupDealInput {
  productId: string;
  targetQuantity: number;
  initialQuantity: number;
  buildingName: string;
  creatorName: string;
}

interface CustomerState {
  categories: ProductCategory[];
  shops: ShopSummary[];
  products: ProductItem[];
  groupDeals: GroupDeal[];
  cartItems: CartItem[];
  orders: CustomerOrderRecord[];
  notifications: { id: string; title: string; body: string }[];
  selectedCategoryId: string;
  searchQuery: string;
  isLoading: boolean;
  syncError: string | null;
  couponCode: string | null;
  couponDiscount: number;
  hydrateCustomerWorkspace: (token?: string) => Promise<void>;
  setSelectedCategory: (categoryId: string) => void;
  setSearchQuery: (query: string) => void;
  addToCart: (item: Omit<CartItem, 'id'>) => void;
  incrementCartItem: (cartItemId: string) => void;
  decrementCartItem: (cartItemId: string) => void;
  applyCouponCode: (code: string) => Promise<void>;
  reorderLastOrder: (orderId?: string) => Promise<void>;
  joinGroupDeal: (
    dealId: string,
    quantity: number,
    userName?: string,
    flatLabel?: string
  ) => Promise<void>;
  createGroupDeal: (input: CreateGroupDealInput) => Promise<GroupDeal>;
  checkoutMultiShopCart: (
    paymentMethod: 'UPI' | 'Card' | 'COD'
  ) => Promise<CustomerOrderRecord>;
  getGroupedCart: () => CartShopGroup[];
  getBillSummary: () => CartBillSummary;
}

function getAuthToken(): string | undefined {
  return useSessionStore.getState().session?.token;
}

export const useCustomerStore = create<CustomerState>((set, get) => ({
  categories: customerCategories,
  shops: nearbyShopsSeed,
  products: productsSeed,
  groupDeals: groupDealsSeed,
  cartItems: appEnv.useMockData ? initialCartItemsSeed : [],
  orders: appEnv.useMockData ? customerOrdersSeed : [],
  notifications: [],
  selectedCategoryId: 'all',
  searchQuery: '',
  isLoading: false,
  syncError: null,
  couponCode: null,
  couponDiscount: 0,

  hydrateCustomerWorkspace: async (explicitToken) => {
    const token = explicitToken ?? getAuthToken();
    const guestCartItems =
      !appEnv.useMockData && token
        ? get().cartItems.filter((item) => item.id.startsWith('cart-'))
        : [];
    set({ isLoading: true, syncError: null });
    try {
      const catalog = await customerService.fetchCatalog(token);
      set({
        categories: catalog.categories,
        shops: catalog.shops,
        products: catalog.products,
        groupDeals: catalog.groupDeals,
        orders: catalog.orders,
      });

      if (!appEnv.useMockData && token) {
        if (guestCartItems.length > 0) {
          await Promise.all(
            guestCartItems.map((guestItem) =>
              customerService
                .addCartItem(
                  {
                    productId: guestItem.productId,
                    shopId: guestItem.shopId,
                    quantity: guestItem.quantity,
                    isGroupDeal: guestItem.isGroupDeal,
                  },
                  token
                )
                .catch(() => null)
            )
          );
        }

        const [cartResponse, notices] = await Promise.all([
          customerService.fetchCart(token),
          customerService.fetchNotifications(token).catch(() => []),
        ]);
        set({
          cartItems: cartResponse.items,
          couponCode: cartResponse.couponCode,
          couponDiscount: cartResponse.summary.couponDiscount,
          notifications: notices.map((n) => ({
            id: n._id,
            title: n.title,
            body: n.body,
          })),
        });
      } else if (!appEnv.useMockData && !token) {
        set((state) => ({
          orders: [],
          notifications: [],
          couponCode: null,
          couponDiscount: 0,
          cartItems: state.cartItems.filter((item) => item.id.startsWith('cart-')),
        }));
      }
      set({ isLoading: false });
    } catch (error) {
      set({
        isLoading: false,
        syncError: error instanceof Error ? error.message : 'Failed to load marketplace',
      });
    }
  },

  setSelectedCategory: (categoryId) => set({ selectedCategoryId: categoryId }),
  setSearchQuery: (query) => set({ searchQuery: query }),

  addToCart: (incomingItem) => {
    const token = getAuthToken();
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
    });

    if (!appEnv.useMockData && token) {
      customerService
        .addCartItem(
          {
            productId: incomingItem.productId,
            shopId: incomingItem.shopId,
            quantity: incomingItem.quantity,
            isGroupDeal: incomingItem.isGroupDeal,
          },
          token
        )
        .then((serverCart) => {
          const stillInLocalCart = get().cartItems.some(
            (item) =>
              item.productId === incomingItem.productId &&
              item.shopId === incomingItem.shopId &&
              item.isGroupDeal === incomingItem.isGroupDeal
          );
          if (!stillInLocalCart) {
            const addedItem = serverCart.items.find(
              (item) =>
                item.productId === incomingItem.productId &&
                item.shopId === incomingItem.shopId &&
                item.isGroupDeal === incomingItem.isGroupDeal
            );
            if (addedItem) {
              void customerService
                .updateCartItemQuantity(addedItem.id, 0, token)
                .then((updated) => {
                  set({
                    cartItems: updated.items,
                    couponCode: updated.couponCode,
                    couponDiscount: updated.summary.couponDiscount,
                  });
                })
                .catch(() => {});
              return;
            }
          }

          set({
            cartItems: serverCart.items,
            couponCode: serverCart.couponCode,
            couponDiscount: serverCart.summary.couponDiscount,
          });
        })
        .catch((error) => {
          set({ syncError: error instanceof Error ? error.message : 'Cart sync failed' });
        });
    }
  },

  incrementCartItem: (cartItemId) => {
    const token = getAuthToken();
    const targetItem = get().cartItems.find((item) => item.id === cartItemId);
    if (!targetItem) return;

    const nextQuantity = targetItem.quantity + 1;
    set((state) => ({
      cartItems: state.cartItems.map((cartItem) =>
        cartItem.id === cartItemId ? { ...cartItem, quantity: nextQuantity } : cartItem
      ),
    }));

    if (!appEnv.useMockData && token) {
      if (cartItemId.startsWith('cart-')) {
        customerService
          .addCartItem(
            {
              productId: targetItem.productId,
              shopId: targetItem.shopId,
              quantity: 1,
              isGroupDeal: targetItem.isGroupDeal,
            },
            token
          )
          .then((serverCart) => {
            set({
              cartItems: serverCart.items,
              couponCode: serverCart.couponCode,
              couponDiscount: serverCart.summary.couponDiscount,
            });
          })
          .catch(() => {});
        return;
      }

      customerService
        .updateCartItemQuantity(cartItemId, nextQuantity, token)
        .then((serverCart) => {
          set({
            cartItems: serverCart.items,
            couponDiscount: serverCart.summary.couponDiscount,
          });
        })
        .catch(() => {});
    }
  },

  decrementCartItem: (cartItemId) => {
    const token = getAuthToken();
    const targetItem = get().cartItems.find((item) => item.id === cartItemId);
    if (!targetItem) return;

    const nextQuantity = targetItem.quantity - 1;
    set((state) => ({
      cartItems: state.cartItems
        .map((cartItem) =>
          cartItem.id === cartItemId ? { ...cartItem, quantity: nextQuantity } : cartItem
        )
        .filter((cartItem) => cartItem.quantity > 0),
    }));

    if (!appEnv.useMockData && token && !cartItemId.startsWith('cart-')) {
      customerService
        .updateCartItemQuantity(cartItemId, Math.max(0, nextQuantity), token)
        .then((serverCart) => {
          set({
            cartItems: serverCart.items,
            couponDiscount: serverCart.summary.couponDiscount,
          });
        })
        .catch(() => {});
    }
  },

  applyCouponCode: async (code) => {
    const token = getAuthToken();
    if (!appEnv.useMockData) {
      if (!token) {
        throw new Error('Please sign in to apply a coupon code.');
      }
      const serverCart = await customerService.applyCoupon(code, token);
      set({
        cartItems: serverCart.items,
        couponCode: serverCart.couponCode,
        couponDiscount: serverCart.summary.couponDiscount,
      });
    }
  },

  reorderLastOrder: async (orderId) => {
    const token = getAuthToken();
    if (!appEnv.useMockData && token) {
      const targetOrderId = orderId ?? get().orders[0]?.id;
      if (targetOrderId) {
        const serverCart = await customerService.reorderOrder(targetOrderId, token);
        set({
          cartItems: serverCart.items,
          couponCode: serverCart.couponCode,
          couponDiscount: serverCart.summary.couponDiscount,
        });
        return;
      }
    }

    set((state) => {
      const stapleMilk = state.products.find(
        (product) => product.id === 'prod-amul-milk'
      ) ?? state.products[0];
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
    });
  },

  joinGroupDeal: async (dealId, quantity, userName = 'Sahil Verma', flatLabel = 'Flat 402') => {
    const token = getAuthToken();
    if (!appEnv.useMockData) {
      if (!token) {
        throw new Error('Please sign in to join a group deal.');
      }
      const updatedDeal = await customerService.joinGroupDeal(
        { dealId, quantity, flatLabel },
        token
      );
      await customerService.addCartItem(
        {
          productId: updatedDeal.productId,
          shopId: updatedDeal.shopId,
          quantity,
          isGroupDeal: true,
          groupCampaignId: updatedDeal.id,
        },
        token
      );
      const [cartData] = await Promise.all([customerService.fetchCart(token)]);
      set((state) => ({
        groupDeals: state.groupDeals.map((d) => (d.id === dealId ? updatedDeal : d)),
        cartItems: cartData.items,
      }));
      return;
    }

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
    });
  },

  createGroupDeal: async (input) => {
    const token = getAuthToken();
    if (!appEnv.useMockData) {
      if (!token) {
        throw new Error('Please sign in to create a group deal.');
      }
      const created = await customerService.createGroupDeal(
        {
          productId: input.productId,
          targetQuantity: input.targetQuantity,
          initialQuantity: input.initialQuantity,
          buildingName: input.buildingName,
        },
        token
      );
      set((state) => ({ groupDeals: [created, ...state.groupDeals] }));
      return created;
    }

    const selectedProduct =
      get().products.find((product) => product.id === input.productId) ??
      get().products[0];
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

  checkoutMultiShopCart: async (paymentMethod) => {
    const token = getAuthToken();
    const sessionAddress = useSessionStore.getState().selectedAddress;

    if (!appEnv.useMockData) {
      if (!token) {
        throw new Error('Please sign in to place your order.');
      }
      const shopGroups = get().getGroupedCart();
      const placedOrder = await customerService.placeMultiShopOrder(
        {
          buildingName: sessionAddress.buildingName,
          flatLabel: sessionAddress.flatDetail,
          paymentMethod,
          couponCode: get().couponCode ?? undefined,
          idempotencyKey: `checkout-${Date.now()}`,
          shopIds: shopGroups.map((group) => group.shopId),
          items: get().cartItems.map((item) => ({
            productId: item.productId,
            shopId: item.shopId,
            quantity: item.quantity,
            isGroupDeal: item.isGroupDeal,
          })),
        },
        token
      );

      set((state) => ({
        orders: [placedOrder, ...state.orders.filter((o) => o.id !== placedOrder.id)],
        cartItems: [],
        couponCode: null,
        couponDiscount: 0,
      }));
      return placedOrder;
    }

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

  getGroupedCart: () => groupCartItemsByShop(get().cartItems, get().shops),
  getBillSummary: () => calculateCartBillSummary(get().cartItems),
}));
