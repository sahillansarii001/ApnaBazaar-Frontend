import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppIcon } from '@/components/common/AppIcon';
import { StatusBadge } from '@/components/common/StatusBadge';
import { FilterChipRow } from '@/components/forms/FilterChipRow';
import { SearchField } from '@/components/forms/SearchField';
import { appEnv } from '@/constants/env';
import { VendorInventoryCard } from '@/features/vendor/components/VendorInventoryCard';
import {
  VendorProductFormSheet,
  type VendorProductFormValues,
} from '@/features/vendor/components/VendorProductFormSheet';
import { useVendorStore } from '@/store/vendorStore';
import { palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { VendorInventoryItem } from '@/types/domain';

export function VendorProductsScreen() {
  const insets = useSafeAreaInsets();
  const products = useVendorStore((state) => state.products);
  const addProduct = useVendorStore((state) => state.addProduct);
  const restockProduct = useVendorStore((state) => state.restockProduct);
  const updateProductPrice = useVendorStore((state) => state.updateProductPrice);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilterId, setSelectedFilterId] = useState('all');
  const [isProductSheetOpen, setIsProductSheetOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<VendorInventoryItem | null>(null);

  const lowStockCount = products.filter((inventoryItem) => inventoryItem.isLowStock).length;
  const totalDisplayedCount = appEnv.useMockData ? products.length + 144 : products.length;
  const displayedLowStockCount = appEnv.useMockData ? lowStockCount + 3 : lowStockCount;
  const activeCountLabel = appEnv.useMockData
    ? '142 Active'
    : `${Math.max(0, products.length)} Active`;

  const filterChips = [
    { id: 'all', label: `All (${totalDisplayedCount})` },
    { id: 'Rice & Grains', label: 'Rice & Grains' },
    { id: 'Atta & Flour', label: 'Atta & Flour' },
    { id: 'low', label: `Low Stock (${displayedLowStockCount})` },
  ];

  const matchingInventoryItems = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    return products.filter((inventoryItem) => {
      const matchesFilter =
        selectedFilterId === 'all' ||
        (selectedFilterId === 'low'
          ? inventoryItem.isLowStock
          : inventoryItem.category === selectedFilterId);
      const matchesSearch =
        normalizedQuery.length === 0 ||
        inventoryItem.name.toLowerCase().includes(normalizedQuery) ||
        inventoryItem.category.toLowerCase().includes(normalizedQuery);
      return matchesFilter && matchesSearch;
    });
  }, [products, searchQuery, selectedFilterId]);

  const handleOpenCreateModal = () => {
    setEditingProduct(null);
    setIsProductSheetOpen(true);
  };

  const handleOpenEditModal = (inventoryItem: VendorInventoryItem) => {
    setEditingProduct(inventoryItem);
    setIsProductSheetOpen(true);
  };

  const handleSaveProduct = async (formValues: VendorProductFormValues) => {
    if (editingProduct) {
      updateProductPrice(editingProduct.id, formValues.price, formValues.stockCount);
    } else {
      await addProduct(formValues);
    }
    setIsProductSheetOpen(false);
  };

  return (
    <View style={styles.screenContainer}>
      <View style={[styles.stickyHeader, { paddingTop: Math.max(insets.top, 10) }]}>
        <View style={styles.headerTopRow}>
          <View>
            <Text style={[typography.headlineMd, styles.titleText]}>Products</Text>
            <Text style={[typography.bodySm, typography.tabular, styles.subtitleText]}>
              {totalDisplayedCount} items listed • {displayedLowStockCount} low stock
            </Text>
          </View>
          <StatusBadge label={activeCountLabel} tone="soft" pill />
        </View>

        <SearchField
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search products, brand, or SKU..."
        />

        <FilterChipRow
          options={filterChips}
          selectedId={selectedFilterId}
          onSelect={setSelectedFilterId}
        />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {matchingInventoryItems.map((inventoryItem) => (
          <VendorInventoryCard
            key={inventoryItem.id}
            inventoryItem={inventoryItem}
            onRestock={(productId) => restockProduct(productId, 24)}
            onEdit={handleOpenEditModal}
          />
        ))}
      </ScrollView>

      <Pressable onPress={handleOpenCreateModal} style={styles.floatingAddButton}>
        <AppIcon name="add" size={20} color={palette.onPrimary} />
        <Text style={[typography.labelMd, styles.floatingAddLabel]}>Add Product</Text>
      </Pressable>

      <VendorProductFormSheet
        visible={isProductSheetOpen}
        editingProduct={editingProduct}
        onSubmitForm={handleSaveProduct}
        onClose={() => setIsProductSheetOpen(false)}
      />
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
  headerTopRow: {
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
    gap: spacing.gutterMd,
    paddingBottom: 88,
  },
  floatingAddButton: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.gutterLg,
    paddingVertical: spacing.gutterMd,
    borderRadius: radii.full,
    backgroundColor: palette.primary,
    elevation: 4,
    shadowColor: '#202820',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.16,
    shadowRadius: 6,
  },
  floatingAddLabel: {
    color: palette.onPrimary,
  },
});
