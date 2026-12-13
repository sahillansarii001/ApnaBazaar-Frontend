import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { z } from 'zod';
import { ActionButton } from '@/components/buttons/ActionButton';
import { BottomSheetModal } from '@/components/modals/BottomSheetModal';
import { palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { VendorInventoryItem } from '@/types/domain';

export const vendorProductFormSchema = z.object({
  name: z.string().trim().min(2, 'Enter product name'),
  category: z.string().trim().min(2),
  packSize: z.string().trim().min(1),
  price: z.number().min(1, 'Enter valid price'),
  stockCount: z.number().min(0),
  stockUnit: z.string().trim().min(1),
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
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<VendorProductFormValues>({
    resolver: zodResolver(vendorProductFormSchema),
    defaultValues: {
      name: '',
      category: 'Rice & Grains',
      packSize: '1 kg',
      price: 60,
      stockCount: 50,
      stockUnit: 'kg',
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
      });
    } else {
      reset({
        name: '',
        category: 'Rice & Grains',
        packSize: '1 kg',
        price: 60,
        stockCount: 50,
        stockUnit: 'kg',
      });
    }
  }, [editingProduct, reset, visible]);

  return (
    <BottomSheetModal
      visible={visible}
      title={editingProduct ? 'Edit Inventory Item' : 'Add New Product'}
      subtitle="Update shop price and live stock count"
      onClose={onClose}
    >
      <View style={styles.fieldGroup}>
        <Text style={[typography.labelMd, styles.titleText]}>Product Name</Text>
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

      <ActionButton
        label={editingProduct ? 'Save Changes' : 'Publish Product'}
        onPress={handleSubmit(onSubmitForm)}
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
  errorText: {
    color: palette.error,
  },
});
