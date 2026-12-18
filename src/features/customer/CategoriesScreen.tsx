import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconCircleButton } from '@/components/buttons/IconCircleButton';
import { EmptyState } from '@/components/common/EmptyState';
import { FilterChipRow } from '@/components/forms/FilterChipRow';
import { SearchField } from '@/components/forms/SearchField';
import { ProductCatalogCard } from '@/features/customer/components/ProductCatalogCard';
import {
  findRegularCartItem,
  toRegularCartItemInput,
} from '@/features/customer/utils/cartPricing';
import { useCustomerStore } from '@/store/customerStore';
import { palette, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import { RefreshableScrollView } from '@/components/common/RefreshableScrollView';
import { useWorkspaceRefresh } from '@/hooks/useWorkspaceRefresh';

export function CategoriesScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const categories = useCustomerStore((state) => state.categories);
  const products = useCustomerStore((state) => state.products);
  const cartItems = useCustomerStore((state) => state.cartItems);
  const selectedCategoryId = useCustomerStore((state) => state.selectedCategoryId);
  const searchQuery = useCustomerStore((state) => state.searchQuery);
  const setSelectedCategory = useCustomerStore((state) => state.setSelectedCategory);
  const setSearchQuery = useCustomerStore((state) => state.setSearchQuery);
  const addToCart = useCustomerStore((state) => state.addToCart);
  const incrementCartItem = useCustomerStore((state) => state.incrementCartItem);
  const decrementCartItem = useCustomerStore((state) => state.decrementCartItem);

  const categoryFilterOptions = [
    { id: 'all', label: 'All Categories' },
    ...categories.map((category) => ({ id: category.id, label: category.label })),
  ];

  const matchingProducts = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    return products.filter((product) => {
      const matchesCategory =
        selectedCategoryId === 'all' || product.categoryId === selectedCategoryId;
      const matchesSearch =
        normalizedQuery.length === 0 ||
        product.name.toLowerCase().includes(normalizedQuery) ||
        product.shopName.toLowerCase().includes(normalizedQuery) ||
        product.categoryLabel.toLowerCase().includes(normalizedQuery);
      return matchesCategory && matchesSearch;
    });
  }, [products, selectedCategoryId, searchQuery]);

  const { refreshing, onRefresh, isLoading } = useWorkspaceRefresh();


  return (
    <View style={styles.screenContainer}>
      <View style={[styles.stickyHeader, { paddingTop: Math.max(insets.top, 10) }]}>
        <View style={styles.headerRow}>
          <View>
            <Text style={[typography.headlineMd, styles.titleText]}>Categories</Text>
            <Text style={[typography.bodySm, styles.subtitleText]}>
              {matchingProducts.length} {matchingProducts.length === 1 ? 'grocery item' : 'groceries'} from nearby kiranas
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
          options={categoryFilterOptions}
          selectedId={selectedCategoryId}
          onSelect={setSelectedCategory}
        />
      </View>

      <RefreshableScrollView refreshing={refreshing} onRefresh={onRefresh} isLoading={isLoading}
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {matchingProducts.length === 0 ? (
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
          <View style={styles.productsGrid}>
            {matchingProducts.map((product) => {
              const cartEntry = findRegularCartItem(cartItems, product.id, product.shopId);
              return (
                <ProductCatalogCard
                  key={product.id}
                  product={product}
                  cartQuantity={cartEntry?.quantity ?? 0}
                  onOpenProduct={(productId) => router.push(`/(customer)/product/${productId}`)}
                  onAddProductToCart={(chosenProduct) =>
                    addToCart(toRegularCartItemInput(chosenProduct))
                  }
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
        )}
      </RefreshableScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screenContainer: {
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleText: {
    color: palette.onSurface,
  },
  subtitleText: {
    color: palette.onSurfaceVariant,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.pageMargin,
    paddingBottom: spacing.gutterXl,
  },
  productsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.gutterMd,
  },
});
