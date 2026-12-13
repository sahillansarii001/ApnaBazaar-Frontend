import type { GroupDiscountTier, ProductCategory, ShopSummary } from '@/types/domain';

export const customerCategories: ProductCategory[] = [
  { id: 'fruits', label: 'Fruits', icon: 'nutrition' },
  { id: 'veggies', label: 'Veggies', icon: 'eco' },
  { id: 'dairy', label: 'Dairy', icon: 'water_drop' },
  { id: 'rice', label: 'Rice', icon: 'rice_bowl' },
  { id: 'atta', label: 'Atta', icon: 'bakery_dining' },
  { id: 'oil-ghee', label: 'Oil & Ghee', icon: 'oil_barrel' },
  { id: 'snacks', label: 'Snacks', icon: 'cookie' },
  { id: 'beverages', label: 'Beverages', icon: 'local_cafe' },
  { id: 'household', label: 'Household', icon: 'cleaning_services' },
  { id: 'care', label: 'Care', icon: 'spa' },
];

export const nearbyShopsSeed: ShopSummary[] = [
  {
    id: 'shop-sharma',
    name: 'Sharma Grocery',
    distanceKm: 0.4,
    rating: 4.8,
    deliveryEtaMins: 20,
    activeGroupDealsCount: 4,
    subtitle: '0.4 km • 20 mins • 4 Group Deals',
    imageKey: 'sharmaGrocery',
  },
  {
    id: 'shop-fresh-mart',
    name: 'Fresh Mart',
    distanceKm: 0.7,
    rating: 4.6,
    deliveryEtaMins: 25,
    activeGroupDealsCount: 2,
    subtitle: '0.7 km • Dairy & Fresh Produce',
    icon: 'storefront',
  },
  {
    id: 'shop-daily-needs',
    name: 'Daily Needs Store',
    distanceKm: 1.1,
    rating: 4.7,
    deliveryEtaMins: 28,
    activeGroupDealsCount: 1,
    subtitle: '1.1 km • Oils, Snacks & Care',
    icon: 'local_mall',
  },
];

export const riceDiscountTiersSeed: GroupDiscountTier[] = [
  { id: 'tier-1', rangeLabel: '1–19 kg', minQuantity: 1, maxQuantity: 19, pricePerUnit: 60 },
  { id: 'tier-2', rangeLabel: '20–49 kg', minQuantity: 20, maxQuantity: 49, pricePerUnit: 55 },
  { id: 'tier-3', rangeLabel: '50–99 kg', minQuantity: 50, maxQuantity: 99, pricePerUnit: 52 },
  { id: 'tier-4', rangeLabel: '100+ kg', minQuantity: 100, pricePerUnit: 48 },
];
