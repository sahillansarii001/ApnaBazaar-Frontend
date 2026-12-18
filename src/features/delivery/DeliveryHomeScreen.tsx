import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { ActionButton } from '@/components/buttons/ActionButton';
import { MetricCard } from '@/components/cards/MetricCard';
import { AppIcon } from '@/components/common/AppIcon';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ActiveDeliverySummaryCard } from '@/features/delivery/components/ActiveDeliverySummaryCard';
import { DeliveryPartnerHeader } from '@/features/delivery/components/DeliveryPartnerHeader';
import { DeliveryShiftStatusCard } from '@/features/delivery/components/DeliveryShiftStatusCard';
import { NextDeliveryRequestCard } from '@/features/delivery/components/NextDeliveryRequestCard';
import { useDeliveryStore } from '@/store/deliveryStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import { formatRupees } from '@/utils/formatters';
import { RefreshableScrollView } from '@/components/common/RefreshableScrollView';
import { useWorkspaceRefresh } from '@/hooks/useWorkspaceRefresh';

export function DeliveryHomeScreen() {
  const router = useRouter();
  const isOnline = useDeliveryStore((state) => state.isOnline);
  const todayDeliveries = useDeliveryStore((state) => state.todayDeliveries);
  const partnerZone = useDeliveryStore((state) => state.partnerZone);
  const partnerRating = useDeliveryStore((state) => state.partnerRating);
  const todayEarnings = useDeliveryStore((state) => state.todayEarnings);
  const availableBalance = useDeliveryStore((state) => state.availableBalance);
  const completedOrders = useDeliveryStore((state) => state.completedOrders);
  const assignments = useDeliveryStore((state) => state.assignments);
  const syncError = useDeliveryStore((state) => state.syncError);
  const toggleOnline = useDeliveryStore((state) => state.toggleOnline);
  const acceptAssignment = useDeliveryStore((state) => state.acceptAssignment);

  const activeAssignment = isOnline
    ? assignments.find((assignment) => assignment.status === 'active')
    : undefined;
  const pendingAssignments = assignments.filter((assignment) => assignment.status === 'new');
  const nextPendingAssignment = isOnline ? pendingAssignments[0] : undefined;
  const completedDistanceKm = assignments
    .filter((assignment) => assignment.status === 'completed')
    .reduce((sum, assignment) => sum + (assignment.totalDistanceKm || 0), 0);

  const { refreshing, onRefresh, isLoading } = useWorkspaceRefresh();


  return (
    <View style={styles.screenContainer}>
      <DeliveryPartnerHeader isOnline={isOnline} />

      <RefreshableScrollView refreshing={refreshing} onRefresh={onRefresh} isLoading={isLoading}
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <DeliveryShiftStatusCard
          isOnline={isOnline}
          partnerZone={partnerZone}
          onToggleOnline={toggleOnline}
        />

        {syncError ? (
          <View style={styles.errorBanner}>
            <AppIcon name="error_outline" size={20} color={palette.error} />
            <Text style={[typography.bodySm, styles.errorBannerText]}>{syncError}</Text>
          </View>
        ) : null}

        <View style={styles.kpiGrid}>
          <View style={styles.kpiRow}>
            <MetricCard
              label="TODAY'S DELIVERIES"
              value={String(todayDeliveries)}
              subtitle={
                completedDistanceKm > 0
                  ? `${completedDistanceKm.toFixed(1)} km`
                  : 'Ready for trips'
              }
              subtitleColor={palette.primary}
            />
            <MetricCard
              label="TODAY'S EARNINGS"
              value={formatRupees(todayEarnings)}
              valueColor={palette.primary}
              subtitle={`Wallet ${formatRupees(availableBalance)}`}
              subtitleColor={palette.primary}
              onPress={() => router.push('/(delivery)/earnings')}
            />
          </View>
          <View style={styles.kpiRow}>
            <MetricCard
              label="COMPLETED ORDERS"
              value={String(completedOrders)}
              subtitle={completedOrders > 0 ? 'QR verified' : 'Shift started'}
            />
            <MetricCard
              label="PENDING ASSIGNMENTS"
              value={String(isOnline ? pendingAssignments.length : 0)}
              trailingSlot={
                isOnline && pendingAssignments.length > 0 ? (
                  <StatusBadge label="Nearby" tone="accent" pill />
                ) : undefined
              }
              onPress={() => router.push('/(delivery)/requests')}
            />
          </View>
        </View>

        {activeAssignment ? (
          <ActiveDeliverySummaryCard
            assignment={activeAssignment}
            onOpenMap={() => router.push('/(delivery)/active-map')}
            onScanPickup={() => router.push('/(delivery)/shop-pickup')}
          />
        ) : null}

        {nextPendingAssignment ? (
          <NextDeliveryRequestCard
            assignment={nextPendingAssignment}
            pendingCount={pendingAssignments.length}
            isOnline={isOnline}
            onViewAll={() => router.push('/(delivery)/requests')}
            onAcceptAssignment={() => {
              if (!isOnline) return;
              void acceptAssignment(nextPendingAssignment.id).then((accepted) => {
                if (accepted) {
                  router.push('/(delivery)/active-map');
                }
              });
            }}
          />
        ) : null}

        <View style={styles.performanceCard}>
          <View style={styles.performanceCopy}>
            <Text style={[typography.labelSm, styles.performanceLabel]}>DAILY PERFORMANCE</Text>
            <Text style={[typography.titleMd, styles.titleText]}>
              {partnerRating.toFixed(1)} ★ Partner Rating
            </Text>
            <Text style={[typography.bodySm, styles.subtitleText]}>
              {isOnline ? 'Active on shift' : 'Offline'} • {partnerZone}
            </Text>
          </View>
          <ActionButton
            label="Earnings →"
            variant="soft"
            compact
            onPress={() => router.push('/(delivery)/earnings')}
          />
        </View>
      </RefreshableScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screenContainer: {
    flex: 1,
    backgroundColor: palette.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.pageMargin,
    gap: spacing.gutterLg,
    paddingBottom: spacing.gutterXl,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
    backgroundColor: palette.errorContainer,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
  },
  errorBannerText: {
    flex: 1,
    color: palette.onErrorContainer,
  },
  kpiGrid: {
    gap: spacing.gutterMd,
  },
  kpiRow: {
    flexDirection: 'row',
    gap: spacing.gutterMd,
  },
  performanceCard: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterMd,
    ...cardElevation,
  },
  performanceCopy: {
    flex: 1,
    gap: 2,
  },
  performanceLabel: {
    color: palette.onSurfaceVariant,
  },
  titleText: {
    color: palette.onSurface,
  },
  subtitleText: {
    color: palette.onSurfaceVariant,
  },
});
