import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ActionButton } from '@/components/buttons/ActionButton';
import { AppIcon } from '@/components/common/AppIcon';
import { EmptyState } from '@/components/common/EmptyState';
import { StatusBadge } from '@/components/common/StatusBadge';
import { SearchField } from '@/components/forms/SearchField';
import { BottomSheetModal } from '@/components/modals/BottomSheetModal';
import { VendorInventoryCard } from '@/features/vendor/components/VendorInventoryCard';
import {
  VendorProductFormSheet,
  type VendorProductFormValues,
} from '@/features/vendor/components/VendorProductFormSheet';
import { useVendorStore } from '@/store/vendorStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { VendorInventoryItem } from '@/types/domain';
import { RefreshableScrollView } from '@/components/common/RefreshableScrollView';
import { useWorkspaceRefresh } from '@/hooks/useWorkspaceRefresh';

type SubPageTab = 'products' | 'categories';

export function VendorProductsScreen() {
  const insets = useSafeAreaInsets();
  const products = useVendorStore((state) => state.products);
  const customCategories = useVendorStore((state) => state.customCategories);
  const addProduct = useVendorStore((state) => state.addProduct);
  const addVendorCategory = useVendorStore((state) => state.addVendorCategory);
  const restockProduct = useVendorStore((state) => state.restockProduct);
  const updateProductPrice = useVendorStore((state) => state.updateProductPrice);

  const [activeSubTab, setActiveSubTab] = useState<SubPageTab>('products');
  const [searchQuery, setSearchQuery] = useState('');
  const [categorySearchQuery, setCategorySearchQuery] = useState('');
  const [selectedFilterCategory, setSelectedFilterCategory] = useState('all');
  const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState(false);
  const [isProductSheetOpen, setIsProductSheetOpen] = useState(false);
  const [isAddCategoryOpen, setIsAddCategoryOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [isSavingCategory, setIsSavingCategory] = useState(false);
  const [categoryError, setCategoryError] = useState<string | null>(null);
  const [editingProduct, setEditingProduct] = useState<VendorInventoryItem | null>(null);

  const lowStockCount = products.filter((inventoryItem) => inventoryItem.isLowStock).length;
  const activeCountLabel = `${products.length} Active`;

  const availableCategories = useMemo(
    () =>
      customCategories.length > 0
        ? customCategories
        : ['Rice & Grains', 'Atta & Flour', 'Daal & Pulses', 'Oil & Ghee', 'Dairy & Fresh'],
    [customCategories]
  );

  const matchingInventoryItems = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    return products.filter((inventoryItem) => {
      const matchesFilter =
        selectedFilterCategory === 'all' ||
        (selectedFilterCategory === 'low'
          ? inventoryItem.isLowStock
          : inventoryItem.category === selectedFilterCategory);
      const matchesSearch =
        normalizedQuery.length === 0 ||
        inventoryItem.name.toLowerCase().includes(normalizedQuery) ||
        inventoryItem.category.toLowerCase().includes(normalizedQuery);
      return matchesFilter && matchesSearch;
    });
  }, [products, searchQuery, selectedFilterCategory]);

  const matchingCategories = useMemo(() => {
    const query = categorySearchQuery.trim().toLowerCase();
    if (!query) return availableCategories;
    return availableCategories.filter((cat) => cat.toLowerCase().includes(query));
  }, [availableCategories, categorySearchQuery]);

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
      updateProductPrice(
        editingProduct.id,
        formValues.price,
        formValues.stockCount,
        formValues.imageUrl
      );
    } else {
      await addProduct(formValues);
    }
    setIsProductSheetOpen(false);
  };

  const handleCreateVendorCategory = async () => {
    if (newCategoryName.trim().length < 2) {
      setCategoryError('Enter a valid category name (min 2 characters).');
      return;
    }
    setCategoryError(null);
    setIsSavingCategory(true);
    try {
      await addVendorCategory(newCategoryName.trim());
      setNewCategoryName('');
      setIsAddCategoryOpen(false);
    } catch (error) {
      setCategoryError(
        error instanceof Error ? error.message : 'Unable to create category.'
      );
    } finally {
      setIsSavingCategory(false);
    }
  };

  const { refreshing, onRefresh, isLoading } = useWorkspaceRefresh();


  return (
    <View style={styles.screenContainer}>
      <View style={[styles.stickyHeader, { paddingTop: Math.max(insets.top, 10) }]}>
        <View style={styles.headerTopRow}>
          <View>
            <Text style={[typography.headlineMd, styles.titleText]}>Products &amp; Categories</Text>
            <Text style={[typography.bodySm, typography.tabular, styles.subtitleText]}>
              {products.length} items listed • {availableCategories.length} categories
            </Text>
          </View>
          <StatusBadge label={activeCountLabel} tone="soft" pill />
        </View>

        <View style={styles.subTabBar}>
          <Pressable
            onPress={() => {
              setActiveSubTab('products');
              setIsCategoryDropdownOpen(false);
            }}
            style={[styles.subTabPill, activeSubTab === 'products' && styles.subTabPillActive]}
          >
            <AppIcon
              name="inventory_2"
              size={18}
              color={activeSubTab === 'products' ? palette.onPrimary : palette.onSurfaceVariant}
            />
            <Text
              style={[
                typography.labelLg,
                { color: activeSubTab === 'products' ? palette.onPrimary : palette.onSurfaceVariant },
              ]}
            >
              Products ({products.length})
            </Text>
          </Pressable>

          <Pressable
            onPress={() => {
              setActiveSubTab('categories');
              setIsCategoryDropdownOpen(false);
            }}
            style={[styles.subTabPill, activeSubTab === 'categories' && styles.subTabPillActive]}
          >
            <AppIcon
              name="category"
              size={18}
              color={activeSubTab === 'categories' ? palette.onPrimary : palette.onSurfaceVariant}
            />
            <Text
              style={[
                typography.labelLg,
                { color: activeSubTab === 'categories' ? palette.onPrimary : palette.onSurfaceVariant },
              ]}
            >
              Categories ({availableCategories.length})
            </Text>
          </Pressable>
        </View>

        {activeSubTab === 'products' ? (
          <>
            <SearchField
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search products, brand, or SKU..."
            />

            <View style={styles.dropdownFilterBox}>
              <Pressable
                onPress={() => setIsCategoryDropdownOpen((prev) => !prev)}
                style={styles.dropdownFilterTrigger}
              >
                <View style={styles.triggerLeft}>
                  <AppIcon name="filter_list" size={18} color={palette.primary} />
                  <Text style={[typography.labelLg, styles.titleText]}>
                    Category Filter: {selectedFilterCategory === 'all' ? 'All Categories' : selectedFilterCategory === 'low' ? 'Low Stock' : selectedFilterCategory}
                  </Text>
                </View>
                <AppIcon
                  name={isCategoryDropdownOpen ? 'keyboard_arrow_up' : 'keyboard_arrow_down'}
                  size={20}
                  color={palette.onSurfaceVariant}
                />
              </Pressable>

              {isCategoryDropdownOpen ? (
                <View style={styles.dropdownFilterMenu}>
                  {[
                    { id: 'all', label: `All Categories (${products.length})` },
                    { id: 'low', label: `Low Stock Items (${lowStockCount})` },
                    ...availableCategories.map((cat) => ({ id: cat, label: cat })),
                  ].map((option) => {
                    const isSelected = selectedFilterCategory === option.id;
                    return (
                      <Pressable
                        key={option.id}
                        onPress={() => {
                          setSelectedFilterCategory(option.id);
                          setIsCategoryDropdownOpen(false);
                        }}
                        style={[
                          styles.dropdownFilterOption,
                          isSelected && styles.dropdownFilterOptionActive,
                        ]}
                      >
                        <Text
                          style={[
                            typography.bodyMd,
                            { color: isSelected ? palette.primary : palette.onSurface },
                          ]}
                        >
                          {option.label}
                        </Text>
                        {isSelected ? (
                          <AppIcon name="check" size={18} color={palette.primary} />
                        ) : null}
                      </Pressable>
                    );
                  })}
                </View>
              ) : null}
            </View>
          </>
        ) : (
          <SearchField
            value={categorySearchQuery}
            onChangeText={setCategorySearchQuery}
            placeholder="Search categories..."
          />
        )}
      </View>

      <RefreshableScrollView refreshing={refreshing} onRefresh={onRefresh} isLoading={isLoading}
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {activeSubTab === 'products' ? (
          matchingInventoryItems.length === 0 ? (
            <EmptyState
              icon="inventory"
              title="No products found"
              description="Tap + Add Product below to publish your first Kirana SKU or adjust your category filter."
              actionLabel="Add Product"
              onActionPress={handleOpenCreateModal}
            />
          ) : (
            matchingInventoryItems.map((inventoryItem) => (
              <VendorInventoryCard
                key={inventoryItem.id}
                inventoryItem={inventoryItem}
                onRestock={() => restockProduct(inventoryItem.id, 10)}
                onEdit={() => handleOpenEditModal(inventoryItem)}
              />
            ))
          )
        ) : (
          <View style={styles.categoriesSection}>
            <View style={styles.categoryCardHeader}>
              <Text style={[typography.titleMd, styles.titleText]}>
                Vendor Product Categories ({matchingCategories.length})
              </Text>
              <Text style={[typography.bodySm, styles.subtitleText]}>
                Categories created here will immediately appear in the dropdown when publishing a product.
              </Text>
            </View>

            {matchingCategories.length === 0 ? (
              <EmptyState
                icon="category"
                title="No categories match your search"
                description="Tap + Add Category to create a new category for your shop."
              />
            ) : (
              matchingCategories.map((catName, index) => {
                const categoryProductCount = products.filter(
                  (p) => p.category.toLowerCase() === catName.toLowerCase()
                ).length;

                return (
                  <View key={`${catName}_${index}`} style={styles.categoryRowCard}>
                    <View style={styles.categoryIconCircle}>
                      <AppIcon name="category" size={22} color={palette.primary} />
                    </View>
                    <View style={styles.categoryMeta}>
                      <Text style={[typography.titleMd, styles.titleText]}>{catName}</Text>
                      <Text style={[typography.bodySm, styles.subtitleText]}>
                        {categoryProductCount} {categoryProductCount === 1 ? 'product' : 'products'} listed
                      </Text>
                    </View>
                    <StatusBadge label="Active" tone="soft" pill />
                  </View>
                );
              })
            )}
          </View>
        )}
      </RefreshableScrollView>

      <View style={[styles.floatingActionContainer, { bottom: 20 }]}>
        {activeSubTab === 'products' ? (
          <ActionButton
            label="+ Add Product"
            variant="primary"
            onPress={handleOpenCreateModal}
            style={styles.floatingButton}
          />
        ) : (
          <ActionButton
            label="+ Add Category"
            variant="primary"
            onPress={() => {
              setCategoryError(null);
              setNewCategoryName('');
              setIsAddCategoryOpen(true);
            }}
            style={styles.floatingButton}
          />
        )}
      </View>

      <VendorProductFormSheet
        visible={isProductSheetOpen}
        editingProduct={editingProduct}
        onSubmitForm={(formValues) => {
          void handleSaveProduct(formValues);
        }}
        onClose={() => setIsProductSheetOpen(false)}
      />

      <BottomSheetModal
        visible={isAddCategoryOpen}
        title="Add Vendor Category"
        subtitle="New category will appear in the product creation dropdown"
        onClose={() => setIsAddCategoryOpen(false)}
      >
        <View style={styles.modalFieldGroup}>
          <Text style={[typography.labelMd, styles.titleText]}>Category Name *</Text>
          <TextInput
            value={newCategoryName}
            onChangeText={setNewCategoryName}
            placeholder="e.g. Spices & Masala, Daal, Dry Fruits"
            placeholderTextColor={palette.onSurfaceVariant}
            style={[typography.bodyMd, styles.modalTextInput]}
          />
          {categoryError ? (
            <Text style={[typography.bodySm, styles.errorText]}>{categoryError}</Text>
          ) : null}
        </View>

        <ActionButton
          label="Create Category"
          icon="add"
          loading={isSavingCategory}
          onPress={() => {
            void handleCreateVendorCategory();
          }}
        />
      </BottomSheetModal>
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
  subTabBar: {
    flexDirection: 'row',
    backgroundColor: palette.surfaceContainerLow,
    borderRadius: radii.md,
    padding: 4,
    gap: 4,
  },
  subTabPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.gutterXs,
    paddingVertical: 10,
    borderRadius: radii.sm,
  },
  subTabPillActive: {
    backgroundColor: palette.primary,
  },
  titleText: {
    color: palette.onSurface,
  },
  subtitleText: {
    color: palette.onSurfaceVariant,
  },
  dropdownFilterBox: {
    gap: 4,
  },
  dropdownFilterTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: palette.background,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.md,
    paddingHorizontal: spacing.gutterMd,
    height: 42,
  },
  triggerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterXs,
  },
  dropdownFilterMenu: {
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.md,
    overflow: 'hidden',
    marginTop: 4,
  },
  dropdownFilterOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: palette.outlineVariant,
  },
  dropdownFilterOptionActive: {
    backgroundColor: palette.surfaceContainerLow,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.pageMargin,
    gap: spacing.gutterMd,
    paddingBottom: 90,
  },
  categoriesSection: {
    gap: spacing.gutterMd,
  },
  categoryCardHeader: {
    gap: 4,
  },
  categoryRowCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterMd,
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    ...cardElevation,
  },
  categoryIconCircle: {
    width: 44,
    height: 44,
    borderRadius: radii.full,
    backgroundColor: palette.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryMeta: {
    flex: 1,
    gap: 2,
  },
  floatingActionContainer: {
    position: 'absolute',
    right: spacing.pageMargin,
  },
  floatingButton: {
    elevation: 6,
  },
  modalFieldGroup: {
    gap: spacing.gutterXs,
    marginBottom: spacing.gutterMd,
  },
  modalTextInput: {
    backgroundColor: palette.background,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.md,
    paddingHorizontal: spacing.gutterMd,
    height: 44,
    color: palette.onSurface,
  },
  errorText: {
    color: palette.error,
  },
});
