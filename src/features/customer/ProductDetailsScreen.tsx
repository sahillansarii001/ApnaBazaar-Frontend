import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ActionButton } from '@/components/buttons/ActionButton';
import { IconCircleButton } from '@/components/buttons/IconCircleButton';
import { EmptyState } from '@/components/common/EmptyState';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ContextualHeader } from '@/components/navigation/ContextualHeader';
import { StickyFooterBar } from '@/components/navigation/StickyFooterBar';
import { stitchImages } from '@/constants/stitchImages';
import { NearbyShopOffersSection } from '@/features/customer/components/NearbyShopOffersSection';
import { ProductDiscountTiersCard } from '@/features/customer/components/ProductDiscountTiersCard';
import { useCustomerStore } from '@/store/customerStore';
import { palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import { formatUnitRate } from '@/utils/formatters';
import { RefreshableScrollView } from '@/components/common/RefreshableScrollView';
import { useWorkspaceRefresh } from '@/hooks/useWorkspaceRefresh';

export function ProductDetailsScreen() {
  const { refreshing, onRefresh, isLoading } = useWorkspaceRefresh();

  const router = useRouter();
  const { productId } = useLocalSearchParams<{ productId: string }>();
  const products = useCustomerStore((state) => state.products);
  const cartItems = useCustomerStore((state) => state.cartItems);
  const addToCart = useCustomerStore((state) => state.addToCart);

  const product = products.find((candidate) => candidate.id === productId) ?? products[0];
  const [selectedPackId, setSelectedPackId] = useState(
    product?.packOptions[0]?.id ?? 'pack-1'
  );
  const [selectedShopId, setSelectedShopId] = useState(
    product?.nearbyOffers[0]?.shopId ?? product?.shopId ?? ''
  );

  if (!product) {
    return (
      <View style={styles.screenContainer}>
        <ContextualHeader title="Product Details" centeredTitle onBack={() => router.back()} />
        <EmptyState
          icon="inventory_2"
          title="Product unavailable"
          description="Return to categories to browse available items from nearby shops."
          actionLabel="Browse Categories"
          onActionPress={() => router.replace('/(customer)/categories')}
        />
      </View>
    );
  }

  const selectedPack =
    product.packOptions.find((packOption) => packOption.id === selectedPackId) ??
    product.packOptions[0];
  const selectedOffer =
    product.nearbyOffers.find((shopOffer) => shopOffer.shopId === selectedShopId) ??
    product.nearbyOffers[0];

  const handleAddToCart = () => {
    const unitPrice = selectedOffer?.unitPrice ?? selectedPack?.regularPrice ?? product.price;
    addToCart({
      productId: product.id,
      shopId: selectedOffer?.shopId ?? product.shopId,
      name: product.name,
      unitDetail: `${selectedPack?.weightText ?? '1 kg'} × ₹${unitPrice}`,
      unitPrice,
      regularUnitPrice: selectedPack?.regularPrice ?? product.mrp,
      quantity: 1,
      isGroupDeal: false,
      imageKey: product.imageKey,
    });
    router.push('/(customer)/cart');
  };

  const handleJoinGroupDeal = () => {
    if (product.linkedDealId) {
      router.push(`/(customer)/group-deals/${product.linkedDealId}`);
      return;
    }
    router.push('/(customer)/group-deals');
  };


  return (
    <View style={styles.screenContainer}>
      <ContextualHeader
        title="Product Details"
        centeredTitle
        onBack={() => router.back()}
        rightSlot={
          <IconCircleButton
            icon="shopping_bag"
            onPress={() => router.push('/(customer)/cart')}
            accessibilityLabel="View Cart"
            badgeCount={cartItems.length}
          />
        }
      />

      <RefreshableScrollView refreshing={refreshing} onRefresh={onRefresh} isLoading={isLoading}
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroBanner}>
          <View style={styles.heroImageFrame}>
            <Image
              source={
                product.imageUrl
                  ? { uri: product.imageUrl }
                  : stitchImages[product.imageKey]
              }
              style={styles.heroImage}
              contentFit="cover"
            />
          </View>
        </View>

        <View style={styles.bodyContent}>
          <View style={styles.titleSection}>
            <View style={styles.metaRow}>
              <Text style={[typography.labelMd, styles.primaryText]}>
                {product.brand} • {product.categoryLabel}
              </Text>
              <StatusBadge
                label={`In Stock (${product.stockCount} ${product.stockUnit})`}
                tone="soft"
              />
            </View>
            <Text style={[typography.headlineMd, styles.onSurfaceText]}>{product.name}</Text>
            <Text style={[typography.bodyMd, styles.mutedText]}>{product.description}</Text>
            <View style={styles.priceRow}>
              <Text style={[typography.headlineLg, typography.tabular, styles.onSurfaceText]}>
                {formatUnitRate(selectedPack?.regularPrice ?? product.price, product.unitLabel)}
              </Text>
              <Text style={[typography.bodySm, styles.mutedText]}>Regular Individual Price</Text>
            </View>
          </View>

          <View style={styles.sectionBlock}>
            <Text style={[typography.labelLg, styles.onSurfaceText]}>Select Pack Size</Text>
            <View style={styles.packGrid}>
              {product.packOptions.map((packOption) => {
                const isSelected = packOption.id === selectedPack?.id;
                return (
                  <Pressable
                    key={packOption.id}
                    onPress={() => setSelectedPackId(packOption.id)}
                    style={[styles.packButton, isSelected && styles.packButtonSelected]}
                  >
                    <Text
                      style={[
                        typography.labelMd,
                        typography.tabular,
                        { color: isSelected ? palette.primary : palette.onSurface },
                      ]}
                    >
                      {packOption.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {product.discountTiers.length > 0 ? (
            <ProductDiscountTiersCard
              tiers={product.discountTiers}
              unitLabel={product.unitLabel}
            />
          ) : null}

          <NearbyShopOffersSection
            offers={product.nearbyOffers}
            selectedShopId={selectedOffer?.shopId}
            unitLabel={product.unitLabel}
            onSelectShop={setSelectedShopId}
          />
        </View>
      </RefreshableScrollView>

      <StickyFooterBar style={styles.dualFooter}>
        <ActionButton
          label="Add to Cart"
          variant="secondary"
          onPress={handleAddToCart}
          style={styles.footerActionButton}
        />
        <ActionButton
          label="Join Group Deal"
          icon="groups"
          onPress={handleJoinGroupDeal}
          style={styles.footerActionButton}
        />
      </StickyFooterBar>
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
    paddingBottom: spacing.gutterXl,
  },
  heroBanner: {
    backgroundColor: palette.surface,
    borderBottomWidth: 1,
    borderBottomColor: palette.outlineVariant,
    padding: spacing.gutterLg,
  },
  heroImageFrame: {
    width: '100%',
    height: 224,
    borderRadius: radii.lg,
    backgroundColor: palette.surfaceContainerLow,
    overflow: 'hidden',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  bodyContent: {
    padding: spacing.pageMargin,
    gap: spacing.gutterLg,
  },
  titleSection: {
    gap: spacing.gutterXs,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  primaryText: {
    color: palette.primary,
  },
  onSurfaceText: {
    color: palette.onSurface,
  },
  mutedText: {
    color: palette.onSurfaceVariant,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.gutterSm,
    paddingTop: spacing.gutterXs,
  },
  sectionBlock: {
    gap: spacing.gutterSm,
  },
  packGrid: {
    flexDirection: 'row',
    gap: spacing.gutterSm,
  },
  packButton: {
    flex: 1,
    paddingVertical: spacing.gutterSm,
    paddingHorizontal: spacing.gutterSm,
    borderRadius: radii.md,
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    alignItems: 'center',
  },
  packButtonSelected: {
    backgroundColor: palette.primarySoft,
    borderColor: palette.primary,
  },
  dualFooter: {
    gap: spacing.gutterSm,
  },
  footerActionButton: {
    flex: 1,
  },
});
