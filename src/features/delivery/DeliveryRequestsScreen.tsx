import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ActionButton } from '@/components/ActionButton';
import { AppIcon } from '@/components/AppIcon';
import { EmptyState } from '@/components/EmptyState';
import { FilterChipRow } from '@/components/FilterChipRow';
import { StatusBadge } from '@/components/StatusBadge';
import { useDeliveryStore } from '@/store/deliveryStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { DeliveryRequestStatus } from '@/types/domain';
import { formatRupees } from '@/utils/formatters';

export function DeliveryRequestsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const assignments = useDeliveryStore((state) => state.assignments);
  const completedOrders = useDeliveryStore((state) => state.completedOrders);
  const acceptAssignment = useDeliveryStore((state) => state.acceptAssignment);
  const rejectAssignment = useDeliveryStore((state) => state.rejectAssignment);

  const [filterTab, setFilterTab] = useState<DeliveryRequestStatus>('new');

  const newCount = assignments.filter((a) => a.status === 'new').length;
  const activeCount = assignments.filter((a) => a.status === 'active').length;

  const filterChips = [
    { id: 'new', label: `New (${newCount})` },
    { id: 'active', label: `Active (${activeCount})` },
    { id: 'completed', label: `Completed (${completedOrders})` },
  ];

  const visibleAssignments = useMemo(
    () => assignments.filter((job) => job.status === filterTab),
    [assignments, filterTab]
  );

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 10) }]}>
        <View style={styles.headerTop}>
          <View>
            <Text style={[typography.titleLg, styles.title]}>Delivery Requests</Text>
            <Text style={[typography.bodySm, styles.subtitle]}>
              Indiranagar Zone • {newCount} assignments nearby
            </Text>
          </View>
          <StatusBadge label={`${newCount} New`} tone="accent" pill />
        </View>

        <FilterChipRow
          options={filterChips}
          selectedId={filterTab}
          onSelect={(id) => setFilterTab(id as DeliveryRequestStatus)}
        />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {visibleAssignments.length === 0 ? (
          <EmptyState
            icon="local_shipping"
            title="No deliveries in this filter"
            description="Switch tabs or stay online to receive incoming grocery orders."
          />
        ) : (
          visibleAssignments.map((job) => (
            <View key={job.id} style={styles.card}>
              <View style={styles.cardTop}>
                <View>
                  <View style={styles.codeRow}>
                    <Text style={[typography.monoMd, styles.primaryText]}>
                      {job.orderNumber}
                    </Text>
                    <StatusBadge
                      label={job.tagLabel}
                      tone={
                        job.tagLabel.includes('Multi-Shop')
                          ? 'accent'
                          : job.tagLabel === 'Group Deal'
                            ? 'primary'
                            : 'neutral'
                      }
                      pill
                    />
                  </View>
                  <Text style={[typography.bodySm, typography.tabular, styles.subtitle, styles.mt4]}>
                    {job.packageSummary}
                  </Text>
                </View>

                <View style={styles.rightPayout}>
                  <Text style={[typography.headlineMd, typography.tabular, styles.primaryText]}>
                    {formatRupees(job.payoutAmount)}
                  </Text>
                  <Text style={[typography.bodySm, typography.tabular, styles.subtitle]}>
                    {job.totalDistanceKm} km total
                  </Text>
                </View>
              </View>

              <View style={styles.routeBox}>
                <View style={styles.routeRow}>
                  <AppIcon name="storefront" size={18} color={palette.primary} />
                  <View style={styles.routeTextCol}>
                    <Text style={[typography.labelMd, styles.title]}>{job.pickupShopName}</Text>
                    <Text style={[typography.bodySm, styles.subtitle]}>
                      {job.pickupAddressLine}
                    </Text>
                  </View>
                </View>
                <View style={styles.routeRow}>
                  <AppIcon name="location_on" size={18} color={palette.secondary} />
                  <View style={styles.routeTextCol}>
                    <Text style={[typography.labelMd, styles.title]}>{job.dropTitle}</Text>
                    <Text style={[typography.bodySm, styles.subtitle]}>
                      {job.dropAddressLine}
                    </Text>
                  </View>
                </View>
              </View>

              {job.status === 'new' ? (
                <View style={styles.threeColBtns}>
                  <ActionButton
                    label="Reject"
                    variant="destructive"
                    compact
                    onPress={() => rejectAssignment(job.id)}
                    style={styles.flexBtn}
                  />
                  <ActionButton
                    label="Details"
                    variant="neutral"
                    compact
                    onPress={() => router.push('/(delivery)/active-map')}
                    style={styles.flexBtn}
                  />
                  <ActionButton
                    label="Accept"
                    compact
                    onPress={() => {
                      acceptAssignment(job.id);
                      router.push('/(delivery)/active-map');
                    }}
                    style={styles.flexBtn}
                  />
                </View>
              ) : (
                <ActionButton
                  label="Open Active Route"
                  icon="navigation"
                  compact
                  onPress={() => router.push('/(delivery)/active-map')}
                />
              )}
            </View>
          ))
        )}
      </ScrollView>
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
    gap: spacing.gutterSm,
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
  mt4: {
    marginTop: 4,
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
  cardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  codeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
  },
  rightPayout: {
    alignItems: 'flex-end',
  },
  routeBox: {
    backgroundColor: palette.surfaceContainerLow,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.md,
    padding: spacing.gutterSm,
    gap: spacing.gutterSm,
  },
  routeRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.gutterSm,
  },
  routeTextCol: {
    flex: 1,
  },
  threeColBtns: {
    flexDirection: 'row',
    gap: spacing.gutterSm,
  },
  flexBtn: {
    flex: 1,
  },
});
