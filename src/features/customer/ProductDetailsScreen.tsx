import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ActionButton } from '@/components/ActionButton';
import { AppIcon } from '@/components/AppIcon';
import { ContextualHeader, IconCircleButton } from '@/components/ScreenHeader';
import { StatusBadge } from '@/components/StatusBadge';
import { stitchImages } from '@/constants/stitchImages';
import { useCustomerStore } from '@/store/customerStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import { formatRupees } from '@/utils/formatters';

export function ProductDetailsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { productId } = useLocalSearchParams<{ productId: string }>();
  const products = useCustomerStore((state) => state.products);
  const cartItems = useCustomerStore((state) => state.cartItems);
  const addToCart = useCustomerStore((state) => state.addToCart);

  const product = products.find((item) => item.id === productId) ?? products[0];
  const [selectedPackId, setSelectedPackId] = useState(
    product.packOptions[0]?.id ?? 'pack-1'
  );
  const [selectedShopId, setSelectedShopId] = useState(
    product.nearbyOffers[0]?.shopId ?? product.shopId
  );

  const selectedPack =
    product.packOptions.find((pack) => pack.id === selectedPackId) ??
    product.packOptions[0];
  const selectedOffer =
    product.nearbyOffers.find((offer) => offer.shopId === selectedShopId) ??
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
    <View style={styles.screen}>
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

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Large Product Image */}
        <View style={styles.heroBanner}>
          <View style={styles.heroImgFrame}>
            <Image
              source={stitchImages[product.imageKey]}
              style={styles.heroImg}
              contentFit="cover"
            />
          </View>
        </View>

        <View style={styles.bodyPad}>
          {/* Title, Brand & Regular Price */}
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
                {formatRupees(selectedPack?.regularPrice ?? product.price)}/{product.unitLabel}
              </Text>
              <Text style={[typography.bodySm, styles.mutedText]}>
                Regular Individual Price
              </Text>
            </View>
          </View>

          {/* Select Pack Size */}
          <View style={styles.sectionGap}>
            <Text style={[typography.labelLg, styles.onSurfaceText]}>Select Pack Size</Text>
            <View style={styles.packGrid}>
              {product.packOptions.map((pack) => {
                const active = pack.id === selectedPack?.id;
                return (
                  <Pressable
                    key={pack.id}
                    onPress={() => setSelectedPackId(pack.id)}
                    style={[styles.packBtn, active && styles.packBtnActive]}
                  >
                    <Text
                      style={[
                        typography.labelMd,
                        typography.tabular,
                        { color: active ? palette.primary : palette.onSurface },
                      ]}
                    >
                      {pack.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Group Discount Tiers */}
          {product.discountTiers.length > 0 ? (
            <View style={styles.tiersCard}>
              <View style={styles.tiersHeader}>
                <View style={styles.tiersTitleGroup}>
                  <AppIcon name="groups" size={20} color={palette.primary} />
                  <Text style={[typography.titleMd, styles.onSurfaceText]}>
                    Group Discount Tiers
                  </Text>
                </View>
                <StatusBadge label="Up to 20% OFF" tone="accent" />
              </View>

              <View style={styles.tiersGrid}>
                {product.discountTiers.map((tier, idx) => {
                  const isLiveTier = idx === 2;
                  const isMaxTier = idx === product.discountTiers.length - 1;
                  return (
                    <View
                      key={tier.id}
                      style={[
                        styles.tierBox,
                        isLiveTier && styles.tierBoxLive,
                        isMaxTier && styles.tierBoxMax,
                      ]}
                    >
                      <Text
                        style={[
                          typography.bodySm,
                          typography.tabular,
                          {
                            color: isLiveTier
                              ? palette.onPrimaryContainer
                              : isMaxTier
                                ? palette.onAccentContainer
                                : palette.onSurfaceVariant,
                          },
                        ]}
                      >
                        {tier.rangeLabel}
                        {isLiveTier ? ' (Live)' : ''}
                      </Text>
                      <Text
                        style={[
                          typography.labelLg,
                          typography.tabular,
                          {
                            color: isLiveTier
                              ? palette.onPrimaryContainer
                              : isMaxTier
                                ? palette.onAccentContainer
                                : palette.onSurface,
                          },
                        ]}
                      >
                        ₹{tier.pricePerUnit}/{product.unitLabel}
                      </Text>
                    </View>
                  );
                })}
              </View>

              <Text style={[typography.bodySm, styles.mutedText]}>
                Final group discount depends on the eligible combined quantity for the same shop, product, and active campaign before deadline.
              </Text>
            </View>
          ) : null}

          {/* Available at Nearby Shops */}
          <View style={styles.sectionGap}>
            <Text style={[typography.titleMd, styles.onSurfaceText]}>
              Available at Nearby Shops
            </Text>
            {product.nearbyOffers.map((offer) => {
              const selected = offer.shopId === selectedOffer?.shopId;
              return (
                <Pressable
                  key={offer.shopId}
                  onPress={() => setSelectedShopId(offer.shopId)}
                  style={[styles.shopOfferCard, selected && styles.shopOfferCardSelected]}
                >
                  <View style={styles.offerLeft}>
                    <View style={styles.offerTitleRow}>
                      <Text style={[typography.labelLg, styles.onSurfaceText]}>
                        {offer.shopName}
                      </Text>
                      {selected ? <StatusBadge label="Selected" tone="soft" /> : null}
                    </View>
                    <Text style={[typography.bodySm, styles.mutedText]}>
                      {offer.distanceKm} km •{' '}
                      {offer.hasActiveGroupDeal
                        ? offer.joinedQuantityText
                        : 'Individual order only'}
                    </Text>
                  </View>
                  <Text
                    style={[
                      typography.labelLg,
                      typography.tabular,
                      { color: selected ? palette.primary : palette.onSurface },
                    ]}
                  >
                    ₹{offer.unitPrice}/{product.unitLabel}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </ScrollView>

      {/* Dual Action Footer */}
      <View
        style={[
          styles.stickyFooter,
          { paddingBottom: Math.max(insets.bottom, spacing.gutterMd) },
        ]}
      >
        <ActionButton
          label="Add to Cart"
          variant="secondary"
          onPress={handleAddToCart}
          style={styles.footerBtn}
        />
        <ActionButton
          label="Join Group Deal"
          icon="groups"
          onPress={handleJoinGroupDeal}
          style={styles.footerBtn}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.background,
  },
  scroll: {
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
  heroImgFrame: {
    width: '100%',
    height: 224,
    borderRadius: radii.lg,
    backgroundColor: palette.surfaceContainerLow,
    overflow: 'hidden',
  },
  heroImg: {
    width: '100%',
    height: '100%',
  },
  bodyPad: {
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
  sectionGap: {
    gap: spacing.gutterSm,
  },
  packGrid: {
    flexDirection: 'row',
    gap: spacing.gutterSm,
  },
  packBtn: {
    flex: 1,
    paddingVertical: spacing.gutterSm,
    paddingHorizontal: spacing.gutterSm,
    borderRadius: radii.md,
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    alignItems: 'center',
  },
  packBtnActive: {
    backgroundColor: palette.primarySoft,
    borderColor: palette.primary,
  },
  tiersCard: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    gap: spacing.gutterMd,
    ...cardElevation,
  },
  tiersHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  tiersTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterXs,
  },
  tiersGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.gutterSm,
  },
  tierBox: {
    width: '48.5%',
    padding: spacing.gutterSm,
    borderRadius: radii.md,
    backgroundColor: palette.surfaceContainerLow,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tierBoxLive: {
    backgroundColor: palette.primaryContainer,
    borderColor: palette.primary,
  },
  tierBoxMax: {
    backgroundColor: palette.accentContainer,
    borderColor: palette.accent,
  },
  shopOfferCard: {
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  shopOfferCardSelected: {
    borderColor: palette.primary,
  },
  offerLeft: {
    flex: 1,
    gap: 2,
  },
  offerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterXs,
  },
  stickyFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
    backgroundColor: palette.surface,
    borderTopWidth: 1,
    borderTopColor: palette.outlineVariant,
    paddingHorizontal: spacing.pageMargin,
    paddingTop: spacing.gutterMd,
  },
  footerBtn: {
    flex: 1,
  },
});
