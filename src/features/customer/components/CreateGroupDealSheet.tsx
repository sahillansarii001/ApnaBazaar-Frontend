import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { z } from 'zod';
import { ActionButton } from '@/components/buttons/ActionButton';
import { BottomSheetModal } from '@/components/modals/BottomSheetModal';
import { palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { ProductItem } from '@/types/domain';

export const createGroupDealSchema = z.object({
  productId: z.string().min(1),
  targetQuantity: z.number().min(20, 'Minimum target is 20').max(500),
  initialQuantity: z.number().min(1, 'Commit at least 1 unit').max(50),
});

export type CreateGroupDealValues = z.infer<typeof createGroupDealSchema>;

interface CreateGroupDealSheetProps {
  visible: boolean;
  buildingName: string;
  eligibleProducts: ProductItem[];
  isSubmitting?: boolean;
  errorMessage?: string | null;
  onCreateDeal: (values: CreateGroupDealValues) => void | Promise<void>;
  onClose: () => void;
}

export function CreateGroupDealSheet({
  visible,
  buildingName,
  eligibleProducts,
  isSubmitting = false,
  errorMessage = null,
  onCreateDeal,
  onClose,
}: CreateGroupDealSheetProps) {
  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<CreateGroupDealValues>({
    resolver: zodResolver(createGroupDealSchema),
    defaultValues: {
      productId: eligibleProducts[0]?.id ?? 'prod-basmati-rice',
      targetQuantity: 100,
      initialQuantity: 5,
    },
  });

  const chosenProductId = useWatch({ control, name: 'productId' });

  useEffect(() => {
    if (
      eligibleProducts.length > 0 &&
      !eligibleProducts.some((product) => product.id === chosenProductId)
    ) {
      setValue('productId', eligibleProducts[0].id);
    }
  }, [eligibleProducts, chosenProductId, setValue]);

  return (
    <BottomSheetModal
      visible={visible}
      title="Create Group Deal"
      subtitle={`Start a bulk order at ${buildingName}`}
      onClose={onClose}
    >
      <View style={styles.formField}>
        <Text style={[typography.labelMd, styles.titleText]}>Select Eligible Product</Text>
        <View style={styles.productChoicesGrid}>
          {eligibleProducts.slice(0, 3).map((product) => {
            const isSelected = chosenProductId === product.id;
            return (
              <Pressable
                key={product.id}
                onPress={() => setValue('productId', product.id)}
                style={[styles.choicePill, isSelected && styles.choicePillActive]}
              >
                <Text
                  style={[
                    typography.labelMd,
                    { color: isSelected ? palette.onPrimary : palette.onSurface },
                  ]}
                >
                  {product.name}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.formField}>
        <Text style={[typography.labelMd, styles.titleText]}>Target Combined Quantity</Text>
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
        {errors.targetQuantity ? (
          <Text style={[typography.bodySm, styles.errorText]}>
            {errors.targetQuantity.message}
          </Text>
        ) : null}
      </View>

      <View style={styles.formField}>
        <Text style={[typography.labelMd, styles.titleText]}>Your Opening Quantity</Text>
        <Controller
          control={control}
          name="initialQuantity"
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
        {errors.initialQuantity ? (
          <Text style={[typography.bodySm, styles.errorText]}>
            {errors.initialQuantity.message}
          </Text>
        ) : null}
      </View>

      {errorMessage ? (
        <Text style={[typography.bodySm, styles.errorText]}>{errorMessage}</Text>
      ) : null}

      <ActionButton
        label="Launch Group Deal"
        loading={isSubmitting}
        onPress={handleSubmit(onCreateDeal)}
      />
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  titleText: {
    color: palette.onSurface,
  },
  formField: {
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
