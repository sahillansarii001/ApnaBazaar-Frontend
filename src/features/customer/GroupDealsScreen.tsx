import { zodResolver } from '@hookform/resolvers/zod';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { z } from 'zod';
import { ActionButton } from '@/components/ActionButton';
import { AppIcon } from '@/components/AppIcon';
import { BottomSheetModal } from '@/components/BottomSheetModal';
import { EmptyState } from '@/components/EmptyState';
import { FilterChipRow } from '@/components/FilterChipRow';
import { ProgressBar } from '@/components/ProgressBar';
import { StatusBadge } from '@/components/StatusBadge';
import { stitchImages } from '@/constants/stitchImages';
import { useCustomerStore } from '@/store/customerStore';
import { useSessionStore } from '@/store/sessionStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import { clampPercentage } from '@/utils/formatters';

const FILTER_TABS = [
  { id: 'all', label: 'All Deals' },
  { id: 'nearby', label: 'Nearby Deals' },
  { id: 'my', label: 'My Groups' },
  { id: 'created', label: 'Created by Me' },
];

const createGroupSchema = z.object({
  productId: z.string().min(1),
  targetQuantity: z.number().min(20, 'Minimum target is 20').max(500),
  initialQuantity: z.number().min(1, 'Commit at least 1 unit').max(50),
});

type CreateGroupValues = z.infer<typeof createGroupSchema>;

export function GroupDealsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const selectedAddress = useSessionStore((state) => state.selectedAddress);
  const session = useSessionStore((state) => state.session);
  const products = useCustomerStore((state) => state.products);
  const groupDeals = useCustomerStore((state) => state.groupDeals);
  const createGroupDeal = useCustomerStore((state) => state.createGroupDeal);

  const [activeTab, setActiveTab] = useState('all');
  const [createModalOpen, setCreateModalOpen] = useState(false);

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<CreateGroupValues>({
    resolver: zodResolver(createGroupSchema),
    defaultValues: {
      productId: 'prod-basmati-rice',
      targetQuantity: 100,
      initialQuantity: 5,
    },
  });

  const chosenProductId = useWatch({ control, name: 'productId' });

  const filteredDeals = useMemo(() => {
    if (activeTab === 'nearby') return groupDeals.filter((d) => d.isNearby);
    if (activeTab === 'my') return groupDeals.filter((d) => d.joinedByCurrentUser);
    if (activeTab === 'created') return groupDeals.filter((d) => d.createdByCurrentUser);
    return groupDeals;
  }, [activeTab, groupDeals]);

  const onCreateSubmit = (values: CreateGroupValues) => {
    const deal = createGroupDeal({
      productId: values.productId,
      targetQuantity: values.targetQuantity,
      initialQuantity: values.initialQuantity,
      buildingName: selectedAddress.buildingName,
      creatorName: session?.fullName ?? 'Sahil Verma',
    });
    setCreateModalOpen(false);
    setActiveTab('created');
    router.push(`/(customer)/group-deals/${deal.id}`);
  };

  return (
    <View style={styles.screen}>
      {/* Sticky Header */}
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 10) }]}>
        <View style={styles.headerTopRow}>
          <View style={styles.headerText}>
            <Text style={[typography.headlineMd, styles.title]}>Group Deals</Text>
            <Text style={[typography.bodySm, styles.subtitle]}>
              Team up at {selectedAddress.buildingName}
            </Text>
          </View>
          <ActionButton
            label="Create Group"
            icon="add"
            compact
            onPress={() => setCreateModalOpen(true)}
          />
        </View>

        <FilterChipRow
          options={FILTER_TABS}
          selectedId={activeTab}
          onSelect={setActiveTab}
        />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Rule Banner */}
        <View style={styles.ruleBanner}>
          <AppIcon name="verified" size={20} color={palette.primary} filled />
          <Text style={[typography.bodySm, styles.ruleText]}>
            Quantities combine only for the same eligible shop, product &amp; campaign. Each customer pays individually.
          </Text>
        </View>

        {activeTab === 'nearby' ? (
          <Text style={[typography.bodyMd, styles.contextNote]}>
            Showing deals within 500m of {selectedAddress.buildingName}.
          </Text>
        ) : null}

        {activeTab === 'my' && filteredDeals.length > 0 ? (
          <Text style={[typography.bodyMd, styles.contextNote]}>
            You have joined {filteredDeals.length} active group deal (
            {filteredDeals[0].title} — {filteredDeals[0].userCommittedQuantity}{' '}
            {filteredDeals[0].unitLabel}).
          </Text>
        ) : null}

        {filteredDeals.length === 0 ? (
          <EmptyState
            icon="group_add"
            title="No groups created yet"
            description="Start a group order for your building and share the QR code with neighbours."
            actionLabel="Create Group"
            onActionPress={() => setCreateModalOpen(true)}
          />
        ) : (
          filteredDeals.map((deal) => {
            const pct = clampPercentage(deal.currentQuantity, deal.targetQuantity);
            const remaining = Math.max(0, deal.targetQuantity - deal.currentQuantity);
            return (
              <View key={deal.id} style={styles.dealCard}>
                <View style={styles.dealTopRow}>
                  <Image
                    source={stitchImages[deal.imageKey]}
                    style={styles.dealThumb}
                    contentFit="cover"
                  />
                  <View style={styles.dealMeta}>
                    <View style={styles.dealMetaTop}>
                      <StatusBadge
                        label={deal.timeRemainingText}
                        tone="accent"
                        icon="schedule"
                      />
                      <Text style={[typography.labelSm, typography.tabular, styles.subtitle]}>
                        {deal.participantsCount} participants
                      </Text>
                    </View>
                    <Text style={[typography.titleMd, styles.title]}>{deal.title}</Text>
                    <Text style={[typography.bodySm, styles.subtitle]}>
                      {deal.shopName} • {deal.distanceKm} km
                    </Text>
                  </View>
                </View>

                <View style={styles.progressSection}>
                  <View style={styles.progressLabels}>
                    <Text style={[typography.labelMd, typography.tabular, styles.primaryText]}>
                      Current: {deal.currentQuantity} {deal.unitLabel} / Target:{' '}
                      {deal.targetQuantity} {deal.unitLabel}
                    </Text>
                    <Text style={[typography.labelSm, typography.tabular, styles.subtitle]}>
                      {remaining} {deal.unitLabel} remaining
                    </Text>
                  </View>
                  <ProgressBar progressPercent={pct} />
                </View>

                <View style={styles.dealFooter}>
                  <View style={styles.priceColumn}>
                    <View style={styles.priceRow}>
                      <Text style={[typography.titleLg, typography.tabular, styles.title]}>
                        ₹{deal.currentPrice}
                        {deal.unitLabel === 'packs' ? '' : `/${deal.unitLabel}`}
                      </Text>
                      <Text style={[typography.bodySm, typography.tabular, styles.strikePrice]}>
                        ₹{deal.regularPrice}
                      </Text>
                    </View>
                    <Text style={[typography.labelSm, typography.tabular, styles.primaryText]}>
                      {deal.nextTierThresholdText}
                    </Text>
                  </View>
                  <ActionButton
                    label="Join Group"
                    onPress={() => router.push(`/(customer)/group-deals/${deal.id}`)}
                  />
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      <BottomSheetModal
        visible={createModalOpen}
        title="Create Group Deal"
        subtitle={`Start a bulk order at ${selectedAddress.buildingName}`}
        onClose={() => setCreateModalOpen(false)}
      >
        <View style={styles.formField}>
          <Text style={[typography.labelMd, styles.title]}>Select Eligible Product</Text>
          <View style={styles.productChoices}>
            {products.slice(0, 3).map((item) => {
              const selected = chosenProductId === item.id;
              return (
                <Pressable
                  key={item.id}
                  onPress={() => setValue('productId', item.id)}
                  style={[styles.choicePill, selected && styles.choicePillActive]}
                >
                  <Text
                    style={[
                      typography.labelMd,
                      { color: selected ? palette.onPrimary : palette.onSurface },
                    ]}
                  >
                    {item.name}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.formField}>
          <Text style={[typography.labelMd, styles.title]}>Target Combined Quantity</Text>
          <Controller
            control={control}
            name="targetQuantity"
            render={({ field: { onChange, value } }) => (
              <TextInput
                value={String(value)}
                onChangeText={(text) => onChange(Number(text.replace(/[^0-9]/g, '')) || 0)}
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
          <Text style={[typography.labelMd, styles.title]}>Your Opening Quantity</Text>
          <Controller
            control={control}
            name="initialQuantity"
            render={({ field: { onChange, value } }) => (
              <TextInput
                value={String(value)}
                onChangeText={(text) => onChange(Number(text.replace(/[^0-9]/g, '')) || 0)}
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

        <ActionButton label="Launch Group Deal" onPress={handleSubmit(onCreateSubmit)} />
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
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  headerText: {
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
    gap: spacing.gutterLg,
    paddingBottom: spacing.gutterXl,
  },
  ruleBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.gutterSm,
    backgroundColor: palette.primarySoft,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
  },
  ruleText: {
    flex: 1,
    color: palette.onPrimaryContainer,
  },
  contextNote: {
    color: palette.onSurfaceVariant,
  },
  dealCard: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    gap: spacing.gutterMd,
    ...cardElevation,
  },
  dealTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.gutterMd,
  },
  dealThumb: {
    width: 80,
    height: 80,
    borderRadius: radii.default,
    backgroundColor: palette.surfaceContainerLow,
  },
  dealMeta: {
    flex: 1,
    gap: spacing.gutterXs,
  },
  dealMetaTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterXs,
  },
  progressSection: {
    gap: spacing.gutterXs,
  },
  progressLabels: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterXs,
  },
  dealFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.gutterSm,
    borderTopWidth: 1,
    borderTopColor: palette.outlineVariant,
  },
  priceColumn: {
    gap: 2,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.gutterXs,
  },
  strikePrice: {
    color: palette.onSurfaceVariant,
    textDecorationLine: 'line-through',
  },
  formField: {
    gap: spacing.gutterXs,
  },
  productChoices: {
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
