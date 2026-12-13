import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ActionButton } from '@/components/ActionButton';
import { AppIcon } from '@/components/AppIcon';
import { BottomSheetModal } from '@/components/BottomSheetModal';
import { BrandLockup } from '@/components/BrandLockup';
import { ProgressBar } from '@/components/ProgressBar';
import { IconCircleButton } from '@/components/ScreenHeader';
import { SearchField } from '@/components/SearchField';
import { StatusBadge } from '@/components/StatusBadge';
import { stitchImages } from '@/constants/stitchImages';
import { customerCategories, nearbyShopsSeed } from '@/mocks/customerSeed';
import { useCustomerStore } from '@/store/customerStore';
import { useSessionStore } from '@/store/sessionStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import { clampPercentage, formatRupees } from '@/utils/formatters';

const SAVED_ADDRESSES = [
  { buildingName: 'Green Park Residency', flatDetail: 'Flat 402, Indiranagar, Bengaluru' },
  { buildingName: 'Green Heights Society', flatDetail: 'Flat 101, 100 Feet Road, Indiranagar' },
];

export function CustomerHomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const session = useSessionStore((state) => state.session);
  const selectedAddress = useSessionStore((state) => state.selectedAddress);
  const setDeliveryAddress = useSessionStore((state) => state.setDeliveryAddress);

  const products = useCustomerStore((state) => state.products);
  const groupDeals = useCustomerStore((state) => state.groupDeals);
  const cartItems = useCustomerStore((state) => state.cartItems);
  const selectedCategoryId = useCustomerStore((state) => state.selectedCategoryId);
  const searchQuery = useCustomerStore((state) => state.searchQuery);
  const setSelectedCategory = useCustomerStore((state) => state.setSelectedCategory);
  const setSearchQuery = useCustomerStore((state) => state.setSearchQuery);
  const addToCart = useCustomerStore((state) => state.addToCart);
  const reorderLastOrder = useCustomerStore((state) => state.reorderLastOrder);

  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const firstName = (session?.fullName ?? 'Sahil Verma').split(' ')[0];
  const primaryDeal = groupDeals[0];
  const dealProgress = clampPercentage(primaryDeal.currentQuantity, primaryDeal.targetQuantity);

  const popularProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const list = query
      ? products.filter(
          (item) =>
            item.name.toLowerCase().includes(query) ||
            item.shopName.toLowerCase().includes(query) ||
            item.categoryLabel.toLowerCase().includes(query)
        )
      : products.filter(
          (item) => item.id === 'prod-aashirvaad-atta' || item.id === 'prod-fortune-oil'
        );
    return list;
  }, [products, searchQuery]);

  const handleQuickAdd = (productId: string) => {
    const item = products.find((p) => p.id === productId);
    if (!item) return;
    addToCart({
      productId: item.id,
      shopId: item.shopId,
      name: item.name,
      unitDetail: item.packSummary,
      unitPrice: item.price,
      regularUnitPrice: item.mrp,
      quantity: 1,
      isGroupDeal: false,
      imageKey: item.imageKey,
    });
  };

  return (
    <View style={styles.screen}>
      {/* Sticky Top App Header */}
      <View style={[styles.stickyHeader, { paddingTop: Math.max(insets.top, 10) }]}>
        <View style={styles.topLocationRow}>
          <Pressable
            onPress={() => setAddressModalOpen(true)}
            style={styles.locationBtn}
            accessibilityRole="button"
            accessibilityLabel="Change delivery building"
          >
            <View style={styles.locationIconBox}>
              <AppIcon name="location_on" size={20} color={palette.primary} />
            </View>
            <View style={styles.locationMeta}>
              <View style={styles.locationTitleRow}>
                <Text style={[typography.labelMd, styles.locationName]} numberOfLines={1}>
                  {selectedAddress.buildingName}
                </Text>
                <AppIcon name="keyboard_arrow_down" size={16} color={palette.primary} />
              </View>
              <Text style={[typography.bodySm, styles.locationSub]} numberOfLines={1}>
                {selectedAddress.flatDetail}
              </Text>
            </View>
          </Pressable>

          <View style={styles.headerActions}>
            <IconCircleButton
              icon="shopping_bag"
              onPress={() => router.push('/(customer)/cart')}
              accessibilityLabel={`Open Multi-Shop Cart with ${cartItems.length} items`}
              badgeCount={cartItems.length}
            />
            <IconCircleButton
              icon="notifications"
              onPress={() => setNotificationsOpen(true)}
              accessibilityLabel="Notifications"
              showDot
            />
          </View>
        </View>

        <View style={styles.greetingRow}>
          <View style={styles.greetingLeft}>
            <Text style={[typography.headlineMd, styles.greetingText]}>
              Good Morning, {firstName}
            </Text>
            <Text style={[typography.bodySm, styles.taglineText]}>
              Har Zaroorat Ka Ek Bazaar
            </Text>
          </View>
          <BrandLockup />
        </View>

        <SearchField
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search groceries, products or shops"
          showFilterButton
          onFilterPress={() => router.push('/(customer)/categories')}
          onSubmitEditing={() => {
            if (searchQuery.trim().length > 0) {
              router.push('/(customer)/categories');
            }
          }}
        />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Promotional Group Buying Banner */}
        <Pressable
          onPress={() => router.push('/(customer)/group-deals')}
          style={styles.promoBanner}
        >
          <View style={styles.promoLeft}>
            <StatusBadge
              label="GROUP BUYING"
              tone="accentSolid"
              icon="groups"
              style={styles.promoBadge}
            />
            <View>
              <Text style={[typography.titleLg, styles.promoTitle]}>
                Save up to 25% with neighbours
              </Text>
              <Text style={[typography.bodySm, styles.promoSubtitle]}>
                Combine orders at your building to unlock wholesale rates.
              </Text>
            </View>
            <View style={styles.promoCtaRow}>
              <Text style={[typography.labelMd, styles.promoCtaText]}>
                Explore {groupDeals.length + 9} Live Deals
              </Text>
              <AppIcon name="arrow_forward" size={16} color={palette.onPrimary} />
            </View>
          </View>
          <Image
            source={stitchImages.promoGroupBuying}
            style={styles.promoImage}
            contentFit="cover"
          />
        </Pressable>

        {/* Shop by Category */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[typography.titleMd, styles.sectionTitle]}>Shop by Category</Text>
            <Pressable onPress={() => router.push('/(customer)/categories')}>
              <Text style={[typography.labelMd, styles.sectionAction]}>See all</Text>
            </Pressable>
          </View>
          <View style={styles.categoryGrid}>
            {customerCategories.map((cat) => {
              const isSelected = selectedCategoryId === cat.id;
              return (
                <Pressable
                  key={cat.id}
                  onPress={() => {
                    setSelectedCategory(cat.id);
                    router.push('/(customer)/categories');
                  }}
                  style={styles.categoryItem}
                >
                  <View
                    style={[
                      styles.categoryIconTile,
                      isSelected && styles.categoryIconTileSelected,
                    ]}
                  >
                    <AppIcon name={cat.icon} size={24} color={palette.primary} />
                  </View>
                  <Text style={[typography.labelSm, styles.categoryLabel]} numberOfLines={1}>
                    {cat.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Active Group Deals */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.sectionTitleGroup}>
              <Text style={[typography.titleMd, styles.sectionTitle]}>Active Group Deals</Text>
              <StatusBadge label="Live" tone="primary" />
            </View>
            <Pressable onPress={() => router.push('/(customer)/group-deals')}>
              <Text style={[typography.labelMd, styles.sectionAction]}>View all</Text>
            </Pressable>
          </View>

          <Pressable
            onPress={() => router.push(`/(customer)/group-deals/${primaryDeal.id}`)}
            style={styles.dealCard}
          >
            <View style={styles.dealTopRow}>
              <Image
                source={stitchImages[primaryDeal.imageKey]}
                style={styles.dealThumb}
                contentFit="cover"
              />
              <View style={styles.dealMeta}>
                <View style={styles.dealBadgeRow}>
                  <StatusBadge
                    label={primaryDeal.timeRemainingText}
                    tone="accent"
                    icon="schedule"
                  />
                  <Text style={[typography.labelSm, typography.tabular, styles.mutedText]}>
                    {primaryDeal.participantsCount} joined
                  </Text>
                </View>
                <Text style={[typography.titleMd, styles.cardTitle]}>
                  {primaryDeal.productTitle}
                </Text>
                <Text style={[typography.bodySm, styles.mutedText]}>
                  {primaryDeal.shopName} • {primaryDeal.distanceKm} km away
                </Text>
              </View>
            </View>

            <View style={styles.progressSection}>
              <View style={styles.progressLabels}>
                <Text style={[typography.labelMd, typography.tabular, styles.primaryText]}>
                  {primaryDeal.currentQuantity} {primaryDeal.unitLabel} / {primaryDeal.targetQuantity}{' '}
                  {primaryDeal.unitLabel} combined
                </Text>
                <Text style={[typography.labelSm, typography.tabular, styles.mutedText]}>
                  {Math.max(0, primaryDeal.targetQuantity - primaryDeal.currentQuantity)}{' '}
                  {primaryDeal.unitLabel} to ₹{primaryDeal.nextTierPrice}/{primaryDeal.unitLabel}
                </Text>
              </View>
              <ProgressBar progressPercent={dealProgress} />
            </View>

            <View style={styles.dealFooter}>
              <View style={styles.priceGroup}>
                <Text style={[typography.titleLg, typography.tabular, styles.cardTitle]}>
                  ₹{primaryDeal.currentPrice}/{primaryDeal.unitLabel}
                </Text>
                <Text style={[typography.bodySm, typography.tabular, styles.strikePrice]}>
                  ₹{primaryDeal.regularPrice}
                </Text>
                <Text style={[typography.labelSm, typography.tabular, styles.primaryText]}>
                  Next: ₹{primaryDeal.nextTierPrice}/{primaryDeal.unitLabel}
                </Text>
              </View>
              <View style={styles.joinPillBtn}>
                <Text style={[typography.labelMd, styles.joinPillText]}>Join Group</Text>
              </View>
            </View>
          </Pressable>
        </View>

        {/* Nearby Grocery Shops */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[typography.titleMd, styles.sectionTitle]}>Nearby Grocery Shops</Text>
            <Text style={[typography.bodySm, styles.mutedText]}>
              {nearbyShopsSeed.length} stores open
            </Text>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.shopsRow}
          >
            {nearbyShopsSeed.map((shop) => (
              <Pressable
                key={shop.id}
                onPress={() => router.push('/(customer)/categories')}
                style={[styles.shopCard, !shop.imageKey && styles.shopCardPadded]}
              >
                {shop.imageKey ? (
                  <>
                    <Image
                      source={stitchImages[shop.imageKey]}
                      style={styles.shopBannerImg}
                      contentFit="cover"
                    />
                    <View style={styles.shopCardBody}>
                      <View style={styles.shopTopRow}>
                        <Text style={[typography.labelLg, styles.cardTitle]} numberOfLines={1}>
                          {shop.name}
                        </Text>
                        <StatusBadge label={`${shop.rating} ★`} tone="soft" />
                      </View>
                      <Text style={[typography.bodySm, styles.mutedText]}>{shop.subtitle}</Text>
                    </View>
                  </>
                ) : (
                  <>
                    <View style={styles.shopTopRow}>
                      <View style={styles.shopIconTile}>
                        <AppIcon
                          name={shop.icon ?? 'storefront'}
                          size={22}
                          color={palette.primary}
                        />
                      </View>
                      <StatusBadge label={`${shop.rating} ★`} tone="soft" />
                    </View>
                    <View>
                      <Text style={[typography.labelLg, styles.cardTitle]}>{shop.name}</Text>
                      <Text style={[typography.bodySm, styles.mutedText]}>{shop.subtitle}</Text>
                    </View>
                  </>
                )}
              </Pressable>
            ))}
          </ScrollView>
        </View>

        {/* Popular Products & Best Discounts */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[typography.titleMd, styles.sectionTitle]}>
              {searchQuery.trim() ? 'Matching Products' : 'Popular & Best Discounts'}
            </Text>
            <Pressable onPress={() => router.push('/(customer)/categories')}>
              <Text style={[typography.labelMd, styles.sectionAction]}>See all</Text>
            </Pressable>
          </View>
          <View style={styles.productsGrid}>
            {popularProducts.map((product) => (
              <Pressable
                key={product.id}
                onPress={() => router.push(`/(customer)/product/${product.id}`)}
                style={styles.productCard}
              >
                <View style={styles.productTop}>
                  <View style={styles.productImgBox}>
                    <Image
                      source={stitchImages[product.imageKey]}
                      style={styles.productImg}
                      contentFit="cover"
                    />
                    <View style={styles.discountTag}>
                      <Text style={[typography.labelSm, typography.tabular, styles.discountTagText]}>
                        {product.discountPercent}% OFF
                      </Text>
                    </View>
                  </View>
                  <View>
                    <Text style={[typography.labelLg, styles.cardTitle]} numberOfLines={1}>
                      {product.name}
                    </Text>
                    <Text style={[typography.bodySm, styles.mutedText]} numberOfLines={1}>
                      {product.packSummary}
                    </Text>
                  </View>
                </View>

                <View style={styles.productFooter}>
                  <View style={styles.productPricePair}>
                    <Text style={[typography.titleMd, typography.tabular, styles.cardTitle]}>
                      {formatRupees(product.price)}
                    </Text>
                    <Text style={[typography.bodySm, typography.tabular, styles.strikePrice]}>
                      {formatRupees(product.mrp)}
                    </Text>
                  </View>
                  <Pressable
                    onPress={() => handleQuickAdd(product.id)}
                    style={styles.addMiniBtn}
                  >
                    <Text style={[typography.labelMd, styles.addMiniText]}>Add</Text>
                  </Pressable>
                </View>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Reorder Quickly */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[typography.titleMd, styles.sectionTitle]}>Reorder Quickly</Text>
            <Text style={[typography.bodySm, styles.mutedText]}>Last ordered 4 days ago</Text>
          </View>
          <View style={styles.reorderCard}>
            <View style={styles.reorderLeft}>
              <Image
                source={stitchImages.amulMilk}
                style={styles.reorderImg}
                contentFit="cover"
              />
              <View style={styles.reorderMeta}>
                <Text style={[typography.labelLg, styles.cardTitle]} numberOfLines={1}>
                  Amul Taaza Milk + 3 items
                </Text>
                <Text style={[typography.bodySm, typography.tabular, styles.mutedText]}>
                  Fresh Mart • ₹214 total
                </Text>
              </View>
            </View>
            <ActionButton
              label="Reorder"
              variant="soft"
              compact
              onPress={() => {
                reorderLastOrder();
                router.push('/(customer)/cart');
              }}
            />
          </View>
        </View>
      </ScrollView>

      <BottomSheetModal
        visible={addressModalOpen}
        title="Delivery Address"
        subtitle="Select your apartment community for group deals"
        onClose={() => setAddressModalOpen(false)}
      >
        {SAVED_ADDRESSES.map((addr) => {
          const active = addr.buildingName === selectedAddress.buildingName;
          return (
            <Pressable
              key={addr.buildingName}
              onPress={() => {
                setDeliveryAddress(addr.buildingName, addr.flatDetail);
                setAddressModalOpen(false);
              }}
              style={[styles.addressOption, active && styles.addressOptionActive]}
            >
              <View style={styles.addressOptionText}>
                <Text style={[typography.labelLg, styles.cardTitle]}>{addr.buildingName}</Text>
                <Text style={[typography.bodySm, styles.mutedText]}>{addr.flatDetail}</Text>
              </View>
              {active ? <StatusBadge label="Selected" tone="soft" /> : null}
            </Pressable>
          );
        })}
      </BottomSheetModal>

      <BottomSheetModal
        visible={notificationsOpen}
        title="Notifications"
        subtitle="Live updates from your neighbourhood"
        onClose={() => setNotificationsOpen(false)}
      >
        <View style={styles.noticeRow}>
          <Text style={[typography.labelMd, styles.cardTitle]}>
            Rice Group Deal reached 65 kg!
          </Text>
          <Text style={[typography.bodySm, styles.mutedText]}>
            35 kg more needed to unlock ₹48/kg tier before deadline.
          </Text>
        </View>
        <View style={styles.noticeRow}>
          <Text style={[typography.labelMd, styles.cardTitle]}>Order #AB-8492 Out for Delivery</Text>
          <Text style={[typography.bodySm, styles.mutedText]}>
            Vikram Singh has picked up your Sharma Grocery order.
          </Text>
        </View>
      </BottomSheetModal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.background,
  },
  stickyHeader: {
    backgroundColor: palette.surface,
    borderBottomWidth: 1,
    borderBottomColor: palette.outlineVariant,
    paddingHorizontal: spacing.pageMargin,
    paddingBottom: spacing.gutterMd,
    gap: spacing.gutterMd,
  },
  topLocationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  locationBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
    flex: 1,
    minWidth: 0,
  },
  locationIconBox: {
    width: 36,
    height: 36,
    borderRadius: radii.default,
    backgroundColor: palette.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  locationMeta: {
    flex: 1,
    minWidth: 0,
  },
  locationTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  locationName: {
    color: palette.primary,
    flexShrink: 1,
  },
  locationSub: {
    color: palette.onSurfaceVariant,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
  },
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  greetingLeft: {
    flex: 1,
  },
  greetingText: {
    color: palette.onSurface,
  },
  taglineText: {
    color: palette.onSurfaceVariant,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.pageMargin,
    paddingTop: spacing.gutterLg,
    paddingBottom: spacing.gutterXl,
    gap: spacing.section,
  },
  promoBanner: {
    flexDirection: 'row',
    backgroundColor: palette.primary,
    borderRadius: radii.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    minHeight: 150,
  },
  promoLeft: {
    flex: 7,
    padding: spacing.gutterLg,
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  promoBadge: {
    borderRadius: radii.sm,
  },
  promoTitle: {
    color: palette.onPrimary,
  },
  promoSubtitle: {
    color: palette.primaryContainer,
    marginTop: 4,
  },
  promoCtaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  promoCtaText: {
    color: palette.onPrimary,
  },
  promoImage: {
    flex: 5,
    minHeight: 150,
  },
  section: {
    gap: spacing.gutterMd,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
  },
  sectionTitle: {
    color: palette.onSurface,
  },
  sectionAction: {
    color: palette.primary,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: spacing.gutterMd,
  },
  categoryItem: {
    width: '18.5%',
    alignItems: 'center',
    gap: spacing.gutterXs,
  },
  categoryIconTile: {
    width: 56,
    height: 56,
    borderRadius: radii.lg,
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryIconTileSelected: {
    backgroundColor: palette.primarySoft,
    borderColor: palette.primary,
  },
  categoryLabel: {
    color: palette.onSurface,
    textAlign: 'center',
  },
  dealCard: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    gap: spacing.gutterMd,
    ...cardElevation,
  },
  dealTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.gutterMd,
  },
  dealThumb: {
    width: 80,
    height: 80,
    borderRadius: radii.default,
    backgroundColor: palette.surfaceContainer,
  },
  dealMeta: {
    flex: 1,
    gap: spacing.gutterXs,
    minWidth: 0,
  },
  dealBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterXs,
  },
  cardTitle: {
    color: palette.onSurface,
  },
  mutedText: {
    color: palette.onSurfaceVariant,
  },
  primaryText: {
    color: palette.primary,
  },
  progressSection: {
    gap: spacing.gutterXs,
  },
  progressLabels: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterXs,
  },
  dealFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.gutterXs,
    borderTopWidth: 1,
    borderTopColor: palette.outlineVariant,
  },
  priceGroup: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.gutterSm,
  },
  strikePrice: {
    color: palette.onSurfaceVariant,
    textDecorationLine: 'line-through',
  },
  joinPillBtn: {
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: 6,
    borderRadius: radii.md,
    backgroundColor: palette.primary,
  },
  joinPillText: {
    color: palette.onPrimary,
  },
  shopsRow: {
    gap: spacing.gutterMd,
    paddingBottom: 2,
  },
  shopCard: {
    width: 224,
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    overflow: 'hidden',
    ...cardElevation,
  },
  shopCardPadded: {
    padding: spacing.gutterMd,
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  shopBannerImg: {
    width: '100%',
    height: 96,
  },
  shopCardBody: {
    padding: spacing.gutterMd,
    gap: spacing.gutterXs,
  },
  shopTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  shopIconTile: {
    width: 40,
    height: 40,
    borderRadius: radii.lg,
    backgroundColor: palette.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  productsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.gutterMd,
  },
  productCard: {
    width: '48%',
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
    ...cardElevation,
  },
  productTop: {
    gap: spacing.gutterSm,
  },
  productImgBox: {
    width: '100%',
    height: 112,
    borderRadius: radii.default,
    backgroundColor: palette.surfaceContainerLow,
    overflow: 'hidden',
    position: 'relative',
  },
  productImg: {
    width: '100%',
    height: '100%',
  },
  discountTag: {
    position: 'absolute',
    top: 6,
    left: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radii.sm,
    backgroundColor: palette.accent,
  },
  discountTagText: {
    color: palette.onAccent,
  },
  productFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.gutterXs,
  },
  productPricePair: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  addMiniBtn: {
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: 5,
    borderRadius: radii.md,
    backgroundColor: palette.primary,
  },
  addMiniText: {
    color: palette.onPrimary,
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
  reorderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterMd,
    flex: 1,
    minWidth: 0,
  },
  reorderImg: {
    width: 56,
    height: 56,
    borderRadius: radii.default,
    backgroundColor: palette.surfaceContainerLow,
  },
  reorderMeta: {
    flex: 1,
    minWidth: 0,
  },
  addressOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.gutterMd,
    borderRadius: radii.lg,
    backgroundColor: palette.background,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    gap: spacing.gutterSm,
  },
  addressOptionActive: {
    borderColor: palette.primary,
    backgroundColor: palette.surfaceContainerLow,
  },
  addressOptionText: {
    flex: 1,
  },
  noticeRow: {
    backgroundColor: palette.surfaceContainerLow,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.md,
    padding: spacing.gutterMd,
    gap: 4,
  },
});
