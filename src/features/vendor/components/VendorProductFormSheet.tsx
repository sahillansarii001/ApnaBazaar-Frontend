import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { z } from 'zod';
import { ActionButton } from '@/components/buttons/ActionButton';
import { AppIcon } from '@/components/common/AppIcon';
import { OptionalImageField } from '@/components/forms/OptionalImageField';
import { BottomSheetModal } from '@/components/modals/BottomSheetModal';
import { useVendorStore } from '@/store/vendorStore';
import { palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { VendorInventoryItem } from '@/types/domain';
import type { SelectedShopImage } from '@/utils/shopImagePicker';

export const vendorProductFormSchema = z.object({
  name: z.string().trim().min(2, 'Enter product name'),
  category: z.string().trim().min(2, 'Select a product category'),
  packSize: z.string().trim().min(1, 'Enter pack size (e.g. 1 kg)'),
  price: z.number().min(1, 'Enter valid price'),
  stockCount: z.number().min(0),
  stockUnit: z.string().trim().min(1),
  imageUrl: z.string().trim().optional(),
  groupTargetQuantity: z.number().min(0).optional(),
  groupDiscountPercent: z.number().min(0).max(100).optional(),
});

export type VendorProductFormValues = z.infer<typeof vendorProductFormSchema>;

interface VendorProductFormSheetProps {
  visible: boolean;
  editingProduct: VendorInventoryItem | null;
  onSubmitForm: (values: VendorProductFormValues) => void;
  onClose: () => void;
}

export function VendorProductFormSheet({
  visible,
  editingProduct,
  onSubmitForm,
  onClose,
}: VendorProductFormSheetProps) {
  const customCategories = useVendorStore((state) => state.customCategories);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [photoOverride, setPhotoOverride] = useState<SelectedShopImage | null | undefined>(
    undefined
  );

  const selectedPhoto: SelectedShopImage | null =
    photoOverride !== undefined
      ? photoOverride
      : editingProduct?.imageUrl
        ? {
            previewUri: editingProduct.imageUrl,
            dataUrl: editingProduct.imageUrl,
            fileName: 'product-photo.jpg',
          }
        : null;

  const availableCategories = useMemo(
    () =>
      customCategories.length > 0
        ? customCategories
        : ['Rice & Grains', 'Atta & Flour', 'Daal & Pulses', 'Oil & Ghee', 'Dairy & Fresh'],
    [customCategories]
  );

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<VendorProductFormValues>({
    resolver: zodResolver(vendorProductFormSchema),
    defaultValues: {
      name: '',
      category: availableCategories[0] ?? 'Rice & Grains',
      packSize: '1 kg',
      price: 60,
      stockCount: 50,
      stockUnit: 'kg',
      imageUrl: '',
      groupTargetQuantity: 0,
      groupDiscountPercent: 0,
    },
  });

  useEffect(() => {
    if (!visible) return;
    if (editingProduct) {
      reset({
        name: editingProduct.name,
        category: editingProduct.category,
        packSize: editingProduct.packSize,
        price: editingProduct.price,
        stockCount: editingProduct.stockCount,
        stockUnit: editingProduct.stockUnit,
        imageUrl: editingProduct.imageUrl ?? '',
        groupTargetQuantity: editingProduct.groupTargetQuantity ?? 0,
        groupDiscountPercent: editingProduct.groupDiscountPercent ?? 0,
      });
    } else {
      reset({
        name: '',
        category: availableCategories[0] ?? 'Rice & Grains',
        packSize: '1 kg',
        price: 60,
        stockCount: 50,
        stockUnit: 'kg',
        imageUrl: '',
        groupTargetQuantity: 0,
        groupDiscountPercent: 0,
      });
    }
  }, [availableCategories, editingProduct, reset, visible]);

  const handleCloseSheet = () => {
    setIsDropdownOpen(false);
    setPhotoOverride(undefined);
    onClose();
  };

  const handleCustomSubmit = (values: VendorProductFormValues) => {
    const resolvedImage = selectedPhoto?.dataUrl ?? selectedPhoto?.previewUri ?? values.imageUrl;
    setIsDropdownOpen(false);
    setPhotoOverride(undefined);
    onSubmitForm({
      ...values,
      imageUrl: resolvedImage,
      groupTargetQuantity:
        values.groupTargetQuantity && values.groupTargetQuantity > 0
          ? values.groupTargetQuantity
          : undefined,
      groupDiscountPercent:
        values.groupDiscountPercent && values.groupDiscountPercent > 0
          ? values.groupDiscountPercent
          : undefined,
    });
  };

  return (
    <BottomSheetModal
      visible={visible}
      title={editingProduct ? 'Edit Inventory Item' : 'Add New Product'}
      subtitle="Update shop price, category, photo, and live stock count"
      onClose={handleCloseSheet}
    >
      <OptionalImageField
        title="Product Photo"
        subtitle="Upload product image to Cloudinary storage"
        uploadLabel="Select Product Photo"
        icon="add_a_photo"
        value={selectedPhoto}
        onChange={setPhotoOverride}
      />

      <View style={styles.fieldGroup}>
        <Text style={[typography.labelMd, styles.titleText]}>Product Name *</Text>
        <Controller
          control={control}
          name="name"
          render={({ field: { onChange, value } }) => (
            <TextInput
              value={value}
              onChangeText={onChange}
              editable={!editingProduct}
              placeholder="India Gate Basmati Rice"
              placeholderTextColor={palette.onSurfaceVariant}
              style={[typography.bodyMd, styles.textInput]}
            />
          )}
        />
        {errors.name ? (
          <Text style={[typography.bodySm, styles.errorText]}>{errors.name.message}</Text>
        ) : null}
      </View>

      <View style={styles.fieldGroup}>
        <Text style={[typography.labelMd, styles.titleText]}>Select Category (Vendor Added) *</Text>
        <Controller
          control={control}
          name="category"
          render={({ field: { onChange, value } }) => (
            <View style={styles.dropdownContainer}>
              <Pressable
                onPress={() => setIsDropdownOpen((prev) => !prev)}
                style={styles.dropdownTrigger}
              >
                <Text style={[typography.bodyMd, styles.titleText]}>
                  {value || 'Select a Category'}
                </Text>
                <AppIcon
                  name={isDropdownOpen ? 'keyboard_arrow_up' : 'keyboard_arrow_down'}
                  size={22}
                  color={palette.onSurfaceVariant}
                />
              </Pressable>

              {isDropdownOpen ? (
                <View style={styles.dropdownMenu}>
                  {availableCategories.map((catName) => {
                    const isSelected = value === catName;
                    return (
                      <Pressable
                        key={catName}
                        onPress={() => {
                          onChange(catName);
                          setIsDropdownOpen(false);
                        }}
                        style={[
                          styles.dropdownMenuItem,
                          isSelected && styles.dropdownMenuItemActive,
                        ]}
                      >
                        <Text
                          style={[
                            typography.bodyMd,
                            { color: isSelected ? palette.primary : palette.onSurface },
                          ]}
                        >
                          {catName}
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
          )}
        />
        {errors.category ? (
          <Text style={[typography.bodySm, styles.errorText]}>{errors.category.message}</Text>
        ) : null}
      </View>

      <View style={styles.twoColumnFields}>
        <View style={styles.halfField}>
          <Text style={[typography.labelMd, styles.titleText]}>Pack Size</Text>
          <Controller
            control={control}
            name="packSize"
            render={({ field: { onChange, value } }) => (
              <TextInput
                value={value}
                onChangeText={onChange}
                placeholder="1 kg"
                placeholderTextColor={palette.onSurfaceVariant}
                style={[typography.bodyMd, styles.textInput]}
              />
            )}
          />
        </View>

        <View style={styles.halfField}>
          <Text style={[typography.labelMd, styles.titleText]}>Stock Unit</Text>
          <Controller
            control={control}
            name="stockUnit"
            render={({ field: { onChange, value } }) => (
              <TextInput
                value={value}
                onChangeText={onChange}
                placeholder="kg / packs"
                placeholderTextColor={palette.onSurfaceVariant}
                style={[typography.bodyMd, styles.textInput]}
              />
            )}
          />
        </View>
      </View>

      <View style={styles.twoColumnFields}>
        <View style={styles.halfField}>
          <Text style={[typography.labelMd, styles.titleText]}>Price (₹)</Text>
          <Controller
            control={control}
            name="price"
            render={({ field: { onChange, value } }) => (
              <TextInput
                value={String(value)}
                onChangeText={(rawText) =>
                  onChange(Number(rawText.replace(/[^0-9]/g, '')) || 0)
                }
                keyboardType="numeric"
                style={[typography.bodyMd, styles.textInput]}
              />
            )}
          />
        </View>

        <View style={styles.halfField}>
          <Text style={[typography.labelMd, styles.titleText]}>Stock Count</Text>
          <Controller
            control={control}
            name="stockCount"
            render={({ field: { onChange, value } }) => (
              <TextInput
                value={String(value)}
                onChangeText={(rawText) =>
                  onChange(Number(rawText.replace(/[^0-9]/g, '')) || 0)
                }
                keyboardType="numeric"
                style={[typography.bodyMd, styles.textInput]}
              />
            )}
          />
        </View>
      </View>

      <View style={styles.twoColumnFields}>
        <View style={styles.halfField}>
          <Text style={[typography.labelMd, styles.titleText]}>Group Target Qty</Text>
          <Controller
            control={control}
            name="groupTargetQuantity"
            render={({ field: { onChange, value } }) => (
              <TextInput
                value={String(value ?? 0)}
                onChangeText={(rawText) =>
                  onChange(Number(rawText.replace(/[^0-9]/g, '')) || 0)
                }
                keyboardType="numeric"
                style={[typography.bodyMd, styles.textInput]}
              />
            )}
          />
        </View>

        <View style={styles.halfField}>
          <Text style={[typography.labelMd, styles.titleText]}>Group Discount %</Text>
          <Controller
            control={control}
            name="groupDiscountPercent"
            render={({ field: { onChange, value } }) => (
              <TextInput
                value={String(value ?? 0)}
                onChangeText={(rawText) =>
                  onChange(Number(rawText.replace(/[^0-9]/g, '')) || 0)
                }
                keyboardType="numeric"
                style={[typography.bodyMd, styles.textInput]}
              />
            )}
          />
        </View>
      </View>

      <ActionButton
        label={editingProduct ? 'Save Changes' : 'Publish Product'}
        onPress={handleSubmit(handleCustomSubmit)}
      />
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  titleText: {
    color: palette.onSurface,
  },
  fieldGroup: {
    gap: spacing.gutterXs,
  },
  twoColumnFields: {
    flexDirection: 'row',
    gap: spacing.gutterSm,
  },
  halfField: {
    flex: 1,
    gap: spacing.gutterXs,
  },
  textInput: {
    backgroundColor: palette.background,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.md,
    paddingHorizontal: spacing.gutterMd,
    height: 44,
    color: palette.onSurface,
  },
  dropdownContainer: {
    gap: 4,
  },
  dropdownTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: palette.background,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.md,
    paddingHorizontal: spacing.gutterMd,
    height: 44,
  },
  dropdownMenu: {
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.md,
    overflow: 'hidden',
    marginTop: 4,
  },
  dropdownMenuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: palette.outlineVariant,
  },
  dropdownMenuItemActive: {
    backgroundColor: palette.surfaceContainerLow,
  },
  errorText: {
    color: palette.error,
  },
});
