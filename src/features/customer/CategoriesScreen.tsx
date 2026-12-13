import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EmptyState } from '@/components/EmptyState';
import { FilterChipRow } from '@/components/FilterChipRow';
import { IconCircleButton } from '@/components/ScreenHeader';
import { SearchField } from '@/components/SearchField';
import { stitchImages } from '@/constants/stitchImages';
import { customerCategories } from '@/mocks/customerSeed';
import { useCustomerStore } from '@/store/customerStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import { formatRupees } from '@/utils/formatters';

export function CategoriesScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const products = useCustomerStore((state) => state.products);
  const cartItems = useCustomerStore((state) => state.cartItems);
  const selectedCategoryId = useCustomerStore((state) => state.selectedCategoryId);
  const searchQuery = useCustomerStore((state) => state.searchQuery);
  const setSelectedCategory = useCustomerStore((state) => state.setSelectedCategory);
  const setSearchQuery = useCustomerStore((state) => state.setSearchQuery);
  const addToCart = useCustomerStore((state) => state.addToCart);

  const chipOptions = [
    { id: 'all', label: 'All Categories' },
    ...customerCategories.map((cat) => ({ id: cat.id, label: cat.label })),
  ];

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return products.filter((item) => {
      const matchesCat =
        selectedCategoryId === 'all' || item.categoryId === selectedCategoryId;
      const matchesQuery =
        query.length === 0 ||
        item.name.toLowerCase().includes(query) ||
        item.shopName.toLowerCase().includes(query) ||
        item.categoryLabel.toLowerCase().includes(query);
      return matchesCat && matchesQuery;
    });
  }, [products, selectedCategoryId, searchQuery]);

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 10) }]}>
        <View style={styles.headerRow}>
          <View>
            <Text style={[typography.headlineMd, styles.title]}>Categories</Text>
            <Text style={[typography.bodySm, styles.subtitle]}>
              {filteredProducts.length} groceries from nearby kiranas
            </Text>
          </View>
          <IconCircleButton
            icon="shopping_bag"
            onPress={() => router.push('/(customer)/cart')}
            accessibilityLabel="Open Cart"
            badgeCount={cartItems.length}
          />
        </View>

        <SearchField
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search rice, atta, oil, milk..."
        />

        <FilterChipRow
          options={chipOptions}
          selectedId={selectedCategoryId}
          onSelect={setSelectedCategory}
        />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {filteredProducts.length === 0 ? (
          <EmptyState
            icon="category"
            title="No groceries in this category"
            description="Try viewing all categories or clearing your search filter."
            actionLabel="Show All Products"
            onActionPress={() => {
              setSelectedCategory('all');
              setSearchQuery('');
            }}
          />
        ) : (
          <View style={styles.grid}>
            {filteredProducts.map((product) => (
              <Pressable
                key={product.id}
                onPress={() => router.push(`/(customer)/product/${product.id}`)}
                style={styles.card}
              >
                <View style={styles.imgWrap}>
                  <Image
                    source={stitchImages[product.imageKey]}
                    style={styles.img}
                    contentFit="cover"
                  />
                  <View style={styles.badge}>
                    <Text style={[typography.labelSm, typography.tabular, styles.badgeText]}>
                      {product.discountPercent}% OFF
                    </Text>
                  </View>
                </View>
                <View style={styles.meta}>
                  <Text style={[typography.labelLg, styles.title]} numberOfLines={1}>
                    {product.name}
                  </Text>
                  <Text style={[typography.bodySm, styles.subtitle]} numberOfLines={1}>
                    {product.packSummary}
                  </Text>
                </View>
                <View style={styles.footer}>
                  <View style={styles.pricePair}>
                    <Text style={[typography.titleMd, typography.tabular, styles.title]}>
                      {formatRupees(product.price)}
                    </Text>
                    <Text style={[typography.bodySm, typography.tabular, styles.strike]}>
                      {formatRupees(product.mrp)}
                    </Text>
                  </View>
                  <Pressable
                    onPress={() =>
                      addToCart({
                        productId: product.id,
                        shopId: product.shopId,
                        name: product.name,
                        unitDetail: product.packSummary,
                        unitPrice: product.price,
                        regularUnitPrice: product.mrp,
                        quantity: 1,
                        isGroupDeal: false,
                        imageKey: product.imageKey,
                      })
                    }
                    style={styles.addBtn}
                  >
                    <Text style={[typography.labelMd, styles.addText]}>Add</Text>
                  </Pressable>
                </View>
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.background,
  },
  header: {
    backgroundColor: palette.surface,
    borderBottomWidth: 1,
    borderBottomColor: palette.outlineVariant,
    paddingHorizontal: spacing.pageMargin,
    paddingBottom: spacing.gutterMd,
    gap: spacing.gutterMd,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    color: palette.onSurface,
  },
  subtitle: {
    color: palette.onSurfaceVariant,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.pageMargin,
    paddingBottom: spacing.gutterXl,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.gutterMd,
  },
  card: {
    width: '48%',
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    gap: spacing.gutterSm,
    justifyContent: 'space-between',
    ...cardElevation,
  },
  imgWrap: {
    width: '100%',
    height: 112,
    borderRadius: radii.default,
    overflow: 'hidden',
    backgroundColor: palette.surfaceContainerLow,
  },
  img: {
    width: '100%',
    height: '100%',
  },
  badge: {
    position: 'absolute',
    top: 6,
    left: 6,
    backgroundColor: palette.accent,
    borderRadius: radii.sm,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  badgeText: {
    color: palette.onAccent,
  },
  meta: {
    gap: 2,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pricePair: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  strike: {
    color: palette.onSurfaceVariant,
    textDecorationLine: 'line-through',
  },
  addBtn: {
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: 5,
    borderRadius: radii.md,
    backgroundColor: palette.primary,
  },
  addText: {
    color: palette.onPrimary,
  },
});
