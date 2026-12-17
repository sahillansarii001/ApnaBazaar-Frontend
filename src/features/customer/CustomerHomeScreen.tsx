import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ActionButton } from '@/components/buttons/ActionButton';
import { SectionHeader } from '@/components/common/SectionHeader';
import { stitchImages } from '@/constants/stitchImages';
import { CategoryShortcutGrid } from '@/features/customer/components/CategoryShortcutGrid';
import { CustomerHomeHeader } from '@/features/customer/components/CustomerHomeHeader';
import { CustomerNotificationsSheet } from '@/features/customer/components/CustomerNotificationsSheet';
import { DeliveryAddressSheet } from '@/features/customer/components/DeliveryAddressSheet';
import { FeaturedGroupDealCard } from '@/features/customer/components/FeaturedGroupDealCard';
import { GroupBuyingPromoBanner } from '@/features/customer/components/GroupBuyingPromoBanner';
import { NearbyShopsCarousel } from '@/features/customer/components/NearbyShopsCarousel';
import { ProductCatalogCard } from '@/features/customer/components/ProductCatalogCard';
import {
  findRegularCartItem,
  toRegularCartItemInput,
} from '@/features/customer/utils/cartPricing';
import { useCustomerStore } from '@/store/customerStore';
import { useSessionStore } from '@/store/sessionStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { ProductItem } from '@/types/domain';
import { formatRupees } from '@/utils/formatters';
import { RefreshableScrollView } from '@/components/common/RefreshableScrollView';
import { useWorkspaceRefresh } from '@/hooks/useWorkspaceRefresh';

export function CustomerHomeScreen() {
  const router = useRouter();
  const session = useSessionStore((state) => state.session);
  const selectedAddress = useSessionStore((state) => state.selectedAddress);
  const setDeliveryAddress = useSessionStore((state) => state.setDeliveryAddress);

  const categories = useCustomerStore((state) => state.categories);
  const shops = useCustomerStore((state) => state.shops);
  const products = useCustomerStore((state) => state.products);
  const groupDeals = useCustomerStore((state) => state.groupDeals);
  const cartItems = useCustomerStore((state) => state.cartItems);
  const orders = useCustomerStore((state) => state.orders);
  const searchQuery = useCustomerStore((state) => state.searchQuery);
  const setSelectedCategory = useCustomerStore((state) => state.setSelectedCategory);
  const setSearchQuery = useCustomerStore((state) => state.setSearchQuery);
  const addToCart = useCustomerStore((state) => state.addToCart);
  const incrementCartItem = useCustomerStore((state) => state.incrementCartItem);
  const decrementCartItem = useCustomerStore((state) => state.decrementCartItem);
  const reorderLastOrder = useCustomerStore((state) => state.reorderLastOrder);

  const [isAddressSheetOpen, setIsAddressSheetOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isReordering, setIsReordering] = useState(false);

  const customerFirstName = session
    ? session.fullName.split(' ')[0]
    : 'Neighbour';
  const primaryGroupDeal = groupDeals[0];
  const latestOrder = orders[0];

  const showcasedProducts = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    if (!normalizedQuery) {
      return products.filter((product) => product.isFeaturedPopular);
    }
    return products.filter(
      (product) =>
        product.name.toLowerCase().includes(normalizedQuery) ||
        product.shopName.toLowerCase().includes(normalizedQuery) ||
        product.categoryLabel.toLowerCase().includes(normalizedQuery)
    );
  }, [products, searchQuery]);

  const handleQuickAddProduct = (product: ProductItem) => {
    addToCart(toRegularCartItemInput(product));
  };

  const { refreshing, onRefresh, isLoading } = useWorkspaceRefresh();


  return (
    <View style={styles.screenContainer}>
      <CustomerHomeHeader
        customerFirstName={customerFirstName}
        buildingName={selectedAddress.buildingName}
        flatDetail={selectedAddress.flatDetail}
        cartCount={cartItems.length}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSubmitSearch={() => {
          if (searchQuery.trim().length > 0) {
            router.push('/(customer)/categories');
          }
        }}
        onOpenFilter={() => {
          setSelectedCategory('all');
          router.push('/(customer)/categories');
        }}
        onOpenAddressSheet={() => setIsAddressSheetOpen(true)}
        onOpenCart={() => router.push('/(customer)/cart')}
        onOpenNotifications={() => setIsNotificationsOpen(true)}
      />

      <RefreshableScrollView refreshing={refreshing} onRefresh={onRefresh} isLoading={isLoading}
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <GroupBuyingPromoBanner
          liveDealsCount={groupDeals.length}
          onPress={() => router.push('/(customer)/group-deals')}
        />

        <CategoryShortcutGrid
          categories={categories}
          onSelectCategory={(categoryId) => {
            setSelectedCategory(categoryId);
            router.push('/(customer)/categories');
          }}
          onSeeAllCategories={() => {
            setSelectedCategory('all');
            router.push('/(customer)/categories');
          }}
        />

        {primaryGroupDeal ? (
          <FeaturedGroupDealCard
            deal={primaryGroupDeal}
            onOpenDeal={(dealId) => router.push(`/(customer)/group-deals/${dealId}`)}
            onViewAllDeals={() => router.push('/(customer)/group-deals')}
          />
        ) : null}

        <NearbyShopsCarousel
          shops={shops}
          onPressShop={() => {
            setSelectedCategory('all');
            router.push('/(customer)/categories');
          }}
        />

        <View style={styles.sectionBlock}>
          <SectionHeader
            title={searchQuery.trim() ? 'Matching Products' : 'Popular & Best Discounts'}
            actionLabel="See all"
            onActionPress={() => {
              setSelectedCategory('all');
              router.push('/(customer)/categories');
            }}
          />
          <View style={styles.productsGrid}>
            {showcasedProducts.map((product) => {
              const cartEntry = findRegularCartItem(cartItems, product.id, product.shopId);
              return (
                <ProductCatalogCard
                  key={product.id}
                  product={product}
                  cartQuantity={cartEntry?.quantity ?? 0}
                  onOpenProduct={(productId) => router.push(`/(customer)/product/${productId}`)}
                  onAddProductToCart={handleQuickAddProduct}
                  onIncrementQuantity={
                    cartEntry ? () => incrementCartItem(cartEntry.id) : undefined
                  }
                  onDecrementQuantity={
                    cartEntry ? () => decrementCartItem(cartEntry.id) : undefined
                  }
                />
              );
            })}
          </View>
        </View>

        {latestOrder ? (
          <View style={styles.sectionBlock}>
            <SectionHeader
              title="Reorder Quickly"
              subtitle={latestOrder.placedAtText}
            />
            <View style={styles.reorderCard}>
              <View style={styles.reorderDetailsRow}>
                <Image
                  source={stitchImages.amulMilk}
                  style={styles.reorderThumbnail}
                  contentFit="cover"
                />
                <View style={styles.reorderMetadata}>
                  <Text style={[typography.labelLg, styles.onSurfaceText]} numberOfLines={1}>
                    {latestOrder.itemsSummary}
                  </Text>
                  <Text style={[typography.bodySm, typography.tabular, styles.mutedText]}>
                    {latestOrder.shopSummary} • {formatRupees(latestOrder.totalAmount)} total
                  </Text>
                </View>
              </View>
              <ActionButton
                label="Reorder"
                variant="soft"
                compact
                loading={isReordering}
                onPress={async () => {
                  setIsReordering(true);
                  try {
                    await reorderLastOrder(latestOrder.id);
                    router.push('/(customer)/cart');
                  } finally {
                    setIsReordering(false);
                  }
                }}
              />
            </View>
          </View>
        ) : null}
      </RefreshableScrollView>

      <DeliveryAddressSheet
        visible={isAddressSheetOpen}
        selectedBuildingName={selectedAddress.buildingName}
        onSelectAddress={setDeliveryAddress}
        onClose={() => setIsAddressSheetOpen(false)}
      />

      <CustomerNotificationsSheet
        visible={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screenContainer: {
    flex: 1,
    backgroundColor: palette.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.pageMargin,
    paddingTop: spacing.gutterLg,
    paddingBottom: spacing.gutterXl,
    gap: spacing.section,
  },
  sectionBlock: {
    gap: spacing.gutterMd,
  },
  productsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.gutterMd,
  },
  reorderCard: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterMd,
    ...cardElevation,
  },
  reorderDetailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterMd,
    flex: 1,
    minWidth: 0,
  },
  reorderThumbnail: {
    width: 56,
    height: 56,
    borderRadius: radii.default,
    backgroundColor: palette.surfaceContainerLow,
  },
  reorderMetadata: {
    flex: 1,
    minWidth: 0,
  },
  onSurfaceText: {
    color: palette.onSurface,
  },
  mutedText: {
    color: palette.onSurfaceVariant,
  },
});
