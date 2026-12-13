import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { z } from 'zod';
import { ActionButton } from '@/components/buttons/ActionButton';
import { BottomSheetModal } from '@/components/modals/BottomSheetModal';
import { palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';

const vendorDealSchema = z.object({
  productName: z.string().trim().min(3, 'Enter product title'),
  targetQuantity: z.number().min(10).max(500),
  tierPrice: z.number().min(10),
  regularPrice: z.number().min(10),
});

export type VendorDealFormValues = z.infer<typeof vendorDealSchema>;

interface LaunchVendorDealSheetProps {
  visible: boolean;
  onPublishDeal: (values: VendorDealFormValues) => void;
  onClose: () => void;
}

export function LaunchVendorDealSheet({
  visible,
  onPublishDeal,
  onClose,
}: LaunchVendorDealSheetProps) {
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<VendorDealFormValues>({
    resolver: zodResolver(vendorDealSchema),
    defaultValues: {
      productName: 'Tata Sampann Toor Dal (1 kg)',
      targetQuantity: 60,
      tierPrice: 138,
      regularPrice: 162,
    },
  });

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
        <Text style={[typography.labelMd, styles.titleText]}>Product &amp; Pack Title</Text>
        <Controller
          control={control}
          name="productName"
          render={({ field: { onChange, value } }) => (
            <TextInput
              value={value}
              onChangeText={onChange}
              style={[typography.bodyMd, styles.textInput]}
            />
          )}
        />
        {errors.productName ? (
          <Text style={[typography.bodySm, styles.errorText]}>
            {errors.productName.message}
          </Text>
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
