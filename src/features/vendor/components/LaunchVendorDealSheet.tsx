import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { z } from 'zod';
import { ActionButton } from '@/components/buttons/ActionButton';
import { BottomSheetModal } from '@/components/modals/BottomSheetModal';
import { palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { VendorInventoryItem } from '@/types/domain';

const vendorDealSchema = z.object({
  productId: z.string().min(1, 'Select a product'),
  targetQuantity: z.number().min(10).max(500),
  tierPrice: z.number().min(10),
  regularPrice: z.number().min(10),
});

export type VendorDealFormValues = z.infer<typeof vendorDealSchema>;

interface LaunchVendorDealSheetProps {
  visible: boolean;
  products: VendorInventoryItem[];
  onPublishDeal: (values: VendorDealFormValues) => void;
  onClose: () => void;
}

export function LaunchVendorDealSheet({
  visible,
  products,
  onPublishDeal,
  onClose,
}: LaunchVendorDealSheetProps) {
  const firstProduct = products[0];
  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm<VendorDealFormValues>({
    resolver: zodResolver(vendorDealSchema),
    defaultValues: {
      productId: firstProduct?.id ?? '',
      targetQuantity: 60,
      tierPrice: firstProduct?.price ?? 60,
      regularPrice: firstProduct?.price ?? 60,
    },
  });
  const chosenProductId = useWatch({ control, name: 'productId' });

  useEffect(() => {
    if (products.length > 0 && !products.some((product) => product.id === chosenProductId)) {
      setValue('productId', products[0].id);
    }
  }, [products, chosenProductId, setValue]);

  const handlePublishSubmit = (formValues: VendorDealFormValues) => {
    onPublishDeal(formValues);
    reset();
    onClose();
  };

  return (
    <BottomSheetModal
      visible={visible}
      title="Launch Shop Group Deal"
      subtitle="Set quantity target and wholesale discount tier"
      onClose={onClose}
    >
      <View style={styles.fieldGroup}>
        <Text style={[typography.labelMd, styles.titleText]}>Select Product</Text>
        <View style={styles.productChoicesGrid}>
          {products.map((product) => {
            const isSelected = chosenProductId === product.id;
            return (
              <Pressable
                key={product.id}
                onPress={() => {
                  setValue('productId', product.id);
                  setValue('tierPrice', product.price);
                  setValue('regularPrice', product.price);
                }}
                style={[styles.choicePill, isSelected && styles.choicePillActive]}
              >
                <Text
                  style={[
                    typography.labelMd,
                    { color: isSelected ? palette.onPrimary : palette.onSurface },
                  ]}
                >
                  {product.name} ({product.packSize})
                </Text>
              </Pressable>
            );
          })}
        </View>
        {errors.productId ? (
          <Text style={[typography.bodySm, styles.errorText]}>{errors.productId.message}</Text>
        ) : null}
      </View>

      <View style={styles.twoColumnFields}>
        <View style={styles.halfColumn}>
          <Text style={[typography.labelMd, styles.titleText]}>Target Qty</Text>
          <Controller
            control={control}
            name="targetQuantity"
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
        <View style={styles.halfColumn}>
          <Text style={[typography.labelMd, styles.titleText]}>Deal Price (₹)</Text>
          <Controller
            control={control}
            name="tierPrice"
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

      <ActionButton label="Publish Group Deal" onPress={handleSubmit(handlePublishSubmit)} />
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
  productChoicesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.gutterSm,
  },
  choicePill: {
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: spacing.gutterSm,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    backgroundColor: palette.background,
  },
  choicePillActive: {
    backgroundColor: palette.primary,
    borderColor: palette.primary,
  },
  twoColumnFields: {
    flexDirection: 'row',
    gap: spacing.gutterSm,
  },
  halfColumn: {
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
