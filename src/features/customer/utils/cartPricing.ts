import type { CartItem, CartShopGroup, ProductItem, ShopSummary } from '@/types/domain';

export function findRegularCartItem(
  cartItems: CartItem[],
  productId: string,
  shopId: string
): CartItem | undefined {
  return cartItems.find(
    (item) =>
      item.productId === productId &&
      item.shopId === shopId &&
      !item.isGroupDeal
  );
}

export function toRegularCartItemInput(product: ProductItem): Omit<CartItem, 'id'> {
  return {
    productId: product.id,
    shopId: product.shopId,
    name: product.name,
    unitDetail: product.packSummary,
    unitPrice: product.price,
    regularUnitPrice: product.mrp,
    quantity: 1,
    isGroupDeal: false,
    imageKey: product.imageKey,
  };
}

export interface CartBillSummary {
  regularSubtotal: number;
  groupSavings: number;
  deliveryFee: number;
  finalTotal: number;
  shopCount: number;
  totalItemsCount: number;
}

export const BUILDING_DELIVERY_FEE = 15;

/** Groups cart line items by fulfilling kirana shop so each vendor displays a discrete package block. */
export function groupCartItemsByShop(
  cartItems: CartItem[],
  knownShops: ShopSummary[]
): CartShopGroup[] {
  const itemsByShopId = new Map<string, CartItem[]>();
  for (const cartItem of cartItems) {
    const shopItems = itemsByShopId.get(cartItem.shopId) ?? [];
    shopItems.push(cartItem);
    itemsByShopId.set(cartItem.shopId, shopItems);
  }

  const shopGroups: CartShopGroup[] = [];
  let packageSequence = 1;

  for (const [shopId, items] of itemsByShopId.entries()) {
    const matchedShop = knownShops.find((shop) => shop.id === shopId);
    shopGroups.push({
      shopId,
      shopName: matchedShop?.name ?? 'Local Kirana',
      distanceKm: matchedShop?.distanceKm ?? 0.5,
      packageLabel: `Package #${packageSequence}`,
      items,
    });
    packageSequence += 1;
  }

  return shopGroups;
}

/** Computes MRP baseline, active group discount savings, flat building fee, and net checkout total. */
export function calculateCartBillSummary(cartItems: CartItem[]): CartBillSummary {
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
  const participatingShopIds = new Set<string>();

  for (const cartItem of cartItems) {
    participatingShopIds.add(cartItem.shopId);
    const baselineUnitPrice = cartItem.regularUnitPrice ?? cartItem.unitPrice;
    regularSubtotal += baselineUnitPrice * cartItem.quantity;
    discountedSubtotal += cartItem.unitPrice * cartItem.quantity;
  }

  const groupSavings = Math.max(0, regularSubtotal - discountedSubtotal);

  return {
    regularSubtotal,
    groupSavings,
    deliveryFee: BUILDING_DELIVERY_FEE,
    finalTotal: discountedSubtotal + BUILDING_DELIVERY_FEE,
    shopCount: participatingShopIds.size,
    totalItemsCount: cartItems.length,
  };
}
