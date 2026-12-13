import { zodResolver } from '@hookform/resolvers/zod';
import { Image } from 'expo-image';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { z } from 'zod';
import { ActionButton } from '@/components/ActionButton';
import { BottomSheetModal } from '@/components/BottomSheetModal';
import { ProgressBar } from '@/components/ProgressBar';
import { StatusBadge } from '@/components/StatusBadge';
import { stitchImages } from '@/constants/stitchImages';
import { useVendorStore } from '@/store/vendorStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import { clampPercentage } from '@/utils/formatters';

const dealSchema = z.object({
  productName: z.string().trim().min(3, 'Enter product title'),
  targetQuantity: z.number().min(10).max(500),
  tierPrice: z.number().min(10),
  regularPrice: z.number().min(10),
});

type DealFormValues = z.infer<typeof dealSchema>;

export function VendorGroupDealsScreen() {
  const insets = useSafeAreaInsets();
  const deals = useVendorStore((state) => state.deals);
  const createDeal = useVendorStore((state) => state.createDeal);
  const [createOpen, setCreateOpen] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<DealFormValues>({
    resolver: zodResolver(dealSchema),
    defaultValues: {
      productName: 'Tata Sampann Toor Dal (1 kg)',
      targetQuantity: 60,
      tierPrice: 138,
      regularPrice: 162,
    },
  });

  const onCreate = (values: DealFormValues) => {
    createDeal(values);
    reset();
    setCreateOpen(false);
  };

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 10) }]}>
        <View style={styles.headerLeft}>
          <Text style={[typography.headlineMd, styles.title]}>Group Deals</Text>
          <Text style={[typography.bodySm, typography.tabular, styles.subtitle]}>
            {deals.length + 1} live campaigns • 38 buyers
          </Text>
        </View>
        <ActionButton
          label="Create Deal"
          icon="add"
          compact
          onPress={() => setCreateOpen(true)}
        />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {deals.map((deal, idx) => {
          const pct = clampPercentage(deal.currentQuantity, deal.targetQuantity);
          const remaining = Math.max(0, deal.targetQuantity - deal.currentQuantity);

          return (
            <View key={deal.id} style={styles.card}>
              <View style={styles.topRow}>
                <Image
                  source={stitchImages[deal.imageKey]}
                  style={styles.thumb}
                  contentFit="cover"
                />
                <View style={styles.meta}>
                  <View style={styles.badgeRow}>
                    <StatusBadge label={deal.timeRemainingText} tone="accent" />
                    <Text style={[typography.labelSm, typography.tabular, styles.subtitle]}>
                      {deal.participantsCount} buyers
                    </Text>
                  </View>
                  <Text style={[typography.titleMd, styles.title]}>{deal.productTitle}</Text>
                  <Text style={[typography.bodySm, typography.tabular, styles.primaryText]}>
                    Current Tier: ₹{deal.currentPrice}
                    {deal.unitLabel === 'packs' ? '' : `/${deal.unitLabel}`} • Next: ₹
                    {deal.nextTierPrice}
                    {deal.unitLabel === 'packs' ? '' : `/${deal.unitLabel}`}
                  </Text>
                </View>
              </View>

              <View style={styles.progressWrap}>
                <View style={styles.progressLabels}>
                  <Text style={[typography.labelMd, typography.tabular, styles.title]}>
                    {deal.currentQuantity} / {deal.targetQuantity} {deal.unitLabel} target
                  </Text>
                  <Text style={[typography.labelSm, typography.tabular, styles.subtitle]}>
                    {remaining} {deal.unitLabel} to go
                  </Text>
                </View>
                <ProgressBar progressPercent={pct} />
              </View>

              {idx === 0 ? (
                <View style={styles.tierRow}>
                  {deal.tiers.map((tier, tIdx) => {
                    const isActive = tIdx === 2;
                    const isMax = tIdx === 3;
                    return (
                      <View
                        key={tier.id}
                        style={[
                          styles.tierBox,
                          isActive && styles.tierBoxActive,
                          isMax && styles.tierBoxMax,
                        ]}
                      >
                        <Text
                          style={[
                            typography.labelSm,
                            typography.tabular,
                            {
                              color: isActive
                                ? palette.onPrimaryContainer
                                : isMax
                                  ? palette.onAccentContainer
                                  : palette.onSurfaceVariant,
                            },
                          ]}
                        >
                          {tier.rangeLabel.replace(' kg', '')}
                        </Text>
                        <Text
                          style={[
                            typography.labelSm,
                            typography.tabular,
                            {
                              color: isActive
                                ? palette.onPrimaryContainer
                                : isMax
                                  ? palette.onAccentContainer
                                  : palette.onSurface,
                            },
                          ]}
                        >
                          ₹{tier.pricePerUnit}
                          {isActive ? ' ✓' : ''}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              ) : null}
            </View>
          );
        })}
      </ScrollView>

      <BottomSheetModal
        visible={createOpen}
        title="Launch Shop Group Deal"
        subtitle="Set quantity target and wholesale discount tier"
        onClose={() => setCreateOpen(false)}
      >
        <View style={styles.fieldGroup}>
          <Text style={[typography.labelMd, styles.title]}>Product &amp; Pack Title</Text>
          <Controller
            control={control}
            name="productName"
            render={({ field: { onChange, value } }) => (
              <TextInput
                value={value}
                onChangeText={onChange}
                style={[typography.bodyMd, styles.input]}
              />
            )}
          />
          {errors.productName ? (
            <Text style={[typography.bodySm, styles.errorText]}>
              {errors.productName.message}
            </Text>
          ) : null}
        </View>

        <View style={styles.twoCol}>
          <View style={styles.halfCol}>
            <Text style={[typography.labelMd, styles.title]}>Target Qty</Text>
            <Controller
              control={control}
              name="targetQuantity"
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
          <View style={styles.halfCol}>
            <Text style={[typography.labelMd, styles.title]}>Deal Price (₹)</Text>
            <Controller
              control={control}
              name="tierPrice"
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

        <ActionButton label="Publish Group Deal" onPress={handleSubmit(onCreate)} />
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  headerLeft: {
    flex: 1,
  },
  title: {
    color: palette.onSurface,
  },
  subtitle: {
    color: palette.onSurfaceVariant,
  },
  primaryText: {
    color: palette.primary,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.pageMargin,
    gap: spacing.gutterMd,
    paddingBottom: spacing.gutterXl,
  },
  card: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    gap: spacing.gutterMd,
    ...cardElevation,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.gutterMd,
  },
  thumb: {
    width: 64,
    height: 64,
    borderRadius: radii.default,
  },
  meta: {
    flex: 1,
    gap: 4,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  progressWrap: {
    gap: 4,
  },
  progressLabels: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tierRow: {
    flexDirection: 'row',
    gap: 4,
  },
  tierBox: {
    flex: 1,
    padding: 6,
    borderRadius: radii.default,
    backgroundColor: palette.surfaceContainerLow,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    alignItems: 'center',
  },
  tierBoxActive: {
    backgroundColor: palette.primaryContainer,
    borderColor: palette.primary,
  },
  tierBoxMax: {
    backgroundColor: palette.accentContainer,
    borderColor: palette.accent,
  },
  fieldGroup: {
    gap: spacing.gutterXs,
  },
  twoCol: {
    flexDirection: 'row',
    gap: spacing.gutterSm,
  },
  halfCol: {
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
