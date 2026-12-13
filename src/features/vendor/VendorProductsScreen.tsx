import { zodResolver } from '@hookform/resolvers/zod';
import { Image } from 'expo-image';
import { useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { z } from 'zod';
import { ActionButton } from '@/components/ActionButton';
import { AppIcon } from '@/components/AppIcon';
import { BottomSheetModal } from '@/components/BottomSheetModal';
import { FilterChipRow } from '@/components/FilterChipRow';
import { SearchField } from '@/components/SearchField';
import { StatusBadge } from '@/components/StatusBadge';
import { stitchImages } from '@/constants/stitchImages';
import { useVendorStore } from '@/store/vendorStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { VendorInventoryItem } from '@/types/domain';
import { formatRupees } from '@/utils/formatters';

const productSchema = z.object({
  name: z.string().trim().min(2, 'Enter product name'),
  category: z.string().trim().min(2),
  packSize: z.string().trim().min(1),
  price: z.number().min(1, 'Enter valid price'),
  stockCount: z.number().min(0),
  stockUnit: z.string().trim().min(1),
});

type ProductFormValues = z.infer<typeof productSchema>;

export function VendorProductsScreen() {
  const insets = useSafeAreaInsets();
  const products = useVendorStore((state) => state.products);
  const addProduct = useVendorStore((state) => state.addProduct);
  const restockProduct = useVendorStore((state) => state.restockProduct);
  const updateProductPrice = useVendorStore((state) => state.updateProductPrice);

  const [query, setQuery] = useState('');
  const [selectedChip, setSelectedChip] = useState('all');
  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState<VendorInventoryItem | null>(null);

  const lowStockCount = products.filter((item) => item.isLowStock).length;

  const chips = [
    { id: 'all', label: `All (${products.length + 144})` },
    { id: 'Rice & Grains', label: 'Rice & Grains' },
    { id: 'Atta & Flour', label: 'Atta & Flour' },
    { id: 'low', label: `Low Stock (${lowStockCount + 3})` },
  ];

  const visibleProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((item) => {
      const chipMatch =
        selectedChip === 'all' ||
        (selectedChip === 'low' ? item.isLowStock : item.category === selectedChip);
      const queryMatch =
        q.length === 0 ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return chipMatch && queryMatch;
    });
  }, [products, query, selectedChip]);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: '',
      category: 'Rice & Grains',
      packSize: '1 kg',
      price: 60,
      stockCount: 50,
      stockUnit: 'kg',
    },
  });

  const openAddModal = () => {
    setEditingItem(null);
    reset({
      name: '',
      category: 'Rice & Grains',
      packSize: '1 kg',
      price: 60,
      stockCount: 50,
      stockUnit: 'kg',
    });
    setModalVisible(true);
  };

  const openEditModal = (item: VendorInventoryItem) => {
    setEditingItem(item);
    reset({
      name: item.name,
      category: item.category,
      packSize: item.packSize,
      price: item.price,
      stockCount: item.stockCount,
      stockUnit: item.stockUnit,
    });
    setModalVisible(true);
  };

  const onSave = (values: ProductFormValues) => {
    if (editingItem) {
      updateProductPrice(editingItem.id, values.price, values.stockCount);
    } else {
      addProduct(values);
    }
    setModalVisible(false);
  };

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 10) }]}>
        <View style={styles.headerTop}>
          <View>
            <Text style={[typography.headlineMd, styles.title]}>Products</Text>
            <Text style={[typography.bodySm, typography.tabular, styles.subtitle]}>
              {products.length + 144} items listed • {lowStockCount + 3} low stock
            </Text>
          </View>
          <StatusBadge label="142 Active" tone="soft" pill />
        </View>

        <SearchField
          value={query}
          onChangeText={setQuery}
          placeholder="Search products, brand, or SKU..."
        />

        <FilterChipRow
          options={chips}
          selectedId={selectedChip}
          onSelect={setSelectedChip}
        />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {visibleProducts.map((item) => (
          <View key={item.id} style={styles.card}>
            <Image
              source={stitchImages[item.imageKey]}
              style={styles.thumb}
              contentFit="cover"
            />
            <View style={styles.meta}>
              <View style={styles.titleRow}>
                <Text style={[typography.labelLg, styles.title]} numberOfLines={1}>
                  {item.name}
                </Text>
                <StatusBadge
                  label={item.isLowStock ? 'Low Stock' : 'Active'}
                  tone={item.isLowStock ? 'accent' : 'primary'}
                />
              </View>
              <Text
                style={[
                  typography.bodySm,
                  typography.tabular,
                  { color: item.isLowStock ? palette.error : palette.onSurfaceVariant },
                ]}
              >
                {item.isLowStock
                  ? `${item.packSize} • Only ${item.stockCount} ${item.stockUnit} left`
                  : `${item.packSize} • Stock: ${item.stockCount} ${item.stockUnit}`}
              </Text>
              <View style={styles.cardFooter}>
                <Text style={[typography.titleMd, typography.tabular, styles.title]}>
                  {formatRupees(item.price)}
                </Text>
                {item.isLowStock ? (
                  <ActionButton
                    label="Restock"
                    compact
                    onPress={() => restockProduct(item.id, 24)}
                  />
                ) : (
                  <ActionButton
                    label="Edit"
                    variant="soft"
                    compact
                    onPress={() => openEditModal(item)}
                  />
                )}
              </View>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* Floating + Add Product Pill */}
      <Pressable onPress={openAddModal} style={styles.fab}>
        <AppIcon name="add" size={20} color={palette.onPrimary} />
        <Text style={[typography.labelMd, styles.fabText]}>Add Product</Text>
      </Pressable>

      <BottomSheetModal
        visible={modalVisible}
        title={editingItem ? 'Edit Inventory Item' : 'Add New Product'}
        subtitle="Update shop price and live stock count"
        onClose={() => setModalVisible(false)}
      >
        <View style={styles.fieldGroup}>
          <Text style={[typography.labelMd, styles.title]}>Product Name</Text>
          <Controller
            control={control}
            name="name"
            render={({ field: { onChange, value } }) => (
              <TextInput
                value={value}
                onChangeText={onChange}
                editable={!editingItem}
                placeholder="India Gate Basmati Rice"
                placeholderTextColor={palette.onSurfaceVariant}
                style={[typography.bodyMd, styles.input]}
              />
            )}
          />
          {errors.name ? (
            <Text style={[typography.bodySm, styles.errorText]}>{errors.name.message}</Text>
          ) : null}
        </View>

        <View style={styles.twoColFields}>
          <View style={styles.halfField}>
            <Text style={[typography.labelMd, styles.title]}>Price (₹)</Text>
            <Controller
              control={control}
              name="price"
              render={({ field: { onChange, value } }) => (
                <TextInput
                  value={String(value)}
                  onChangeText={(text) => onChange(Number(text.replace(/[^0-9]/g, '')) || 0)}
                  keyboardType="numeric"
                  style={[typography.bodyMd, styles.input]}
                />
              )}
            />
          </View>
          <View style={styles.halfField}>
            <Text style={[typography.labelMd, styles.title]}>Stock Count</Text>
            <Controller
              control={control}
              name="stockCount"
              render={({ field: { onChange, value } }) => (
                <TextInput
                  value={String(value)}
                  onChangeText={(text) => onChange(Number(text.replace(/[^0-9]/g, '')) || 0)}
                  keyboardType="numeric"
                  style={[typography.bodyMd, styles.input]}
                />
              )}
            />
          </View>
        </View>

        <ActionButton
          label={editingItem ? 'Save Changes' : 'Publish Product'}
          onPress={handleSubmit(onSave)}
        />
      </BottomSheetModal>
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
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    color: palette.onSurface,
    flexShrink: 1,
  },
  subtitle: {
    color: palette.onSurfaceVariant,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.pageMargin,
    gap: spacing.gutterMd,
    paddingBottom: 88,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterMd,
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    ...cardElevation,
  },
  thumb: {
    width: 64,
    height: 64,
    borderRadius: radii.default,
  },
  meta: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterXs,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 4,
  },
  fab: {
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
  fabText: {
    color: palette.onPrimary,
  },
  fieldGroup: {
    gap: spacing.gutterXs,
  },
  twoColFields: {
    flexDirection: 'row',
    gap: spacing.gutterSm,
  },
  halfField: {
    flex: 1,
    gap: spacing.gutterXs,
  },
  input: {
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
