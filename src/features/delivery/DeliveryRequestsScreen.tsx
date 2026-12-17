import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ActionButton } from '@/components/buttons/ActionButton';
import { AppIcon } from '@/components/common/AppIcon';
import { EmptyState } from '@/components/common/EmptyState';
import { StatusBadge } from '@/components/common/StatusBadge';
import { FilterChipRow } from '@/components/forms/FilterChipRow';
import { useDeliveryStore } from '@/store/deliveryStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { DeliveryRequestStatus } from '@/types/domain';
import { formatRupees } from '@/utils/formatters';
import { RefreshableScrollView } from '@/components/common/RefreshableScrollView';
import { useWorkspaceRefresh } from '@/hooks/useWorkspaceRefresh';

export function DeliveryRequestsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const isOnline = useDeliveryStore((state) => state.isOnline);
  const partnerZone = useDeliveryStore((state) => state.partnerZone);
  const assignments = useDeliveryStore((state) => state.assignments);
  const syncError = useDeliveryStore((state) => state.syncError);
  const acceptAssignment = useDeliveryStore((state) => state.acceptAssignment);
  const rejectAssignment = useDeliveryStore((state) => state.rejectAssignment);

  const [filterTab, setFilterTab] = useState<DeliveryRequestStatus>('new');
  const [offlineNotice, setOfflineNotice] = useState<string | null>(null);

  const newRequestsCount = isOnline
    ? assignments.filter((assignment) => assignment.status === 'new').length
    : 0;
  const activeAssignmentsCount = isOnline
    ? assignments.filter((assignment) => assignment.status === 'active').length
    : 0;
  const completedAssignmentsCount = assignments.filter(
    (assignment) => assignment.status === 'completed'
  ).length;

  const filterChips = [
    { id: 'new', label: `New (${newRequestsCount})` },
    { id: 'active', label: `Active (${activeAssignmentsCount})` },
    { id: 'completed', label: `Completed (${completedAssignmentsCount})` },
  ];

  const matchingAssignments = useMemo(() => {
    if (!isOnline && filterTab !== 'completed') {
      return [];
    }
    return assignments.filter((assignment) => assignment.status === filterTab);
  }, [assignments, filterTab, isOnline]);

  const handleAccept = async (assignmentId: string) => {
    if (!isOnline) {
      setOfflineNotice('You are currently Offline. Switch duty status to Online to accept deliveries.');
      return;
    }
    const accepted = await acceptAssignment(assignmentId);
    if (accepted) {
      router.push('/(delivery)/active-map');
    }
  };

  const { refreshing, onRefresh, isLoading } = useWorkspaceRefresh();


  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 10) }]}>
        <View style={styles.headerTop}>
          <View>
            <Text style={[typography.titleLg, styles.title]}>Delivery Requests</Text>
            <Text style={[typography.bodySm, styles.subtitle]}>
              {partnerZone} • {isOnline ? `${newRequestsCount} assignments nearby` : 'Offline'}
            </Text>
          </View>
          <StatusBadge
            label={isOnline ? `${newRequestsCount} New` : 'Offline'}
            tone={isOnline ? 'accent' : 'error'}
            pill
          />
        </View>

        <FilterChipRow
          options={filterChips}
          selectedId={filterTab}
          onSelect={(statusId) => {
            setOfflineNotice(null);
            setFilterTab(statusId as DeliveryRequestStatus);
          }}
        />
      </View>

      <RefreshableScrollView refreshing={refreshing} onRefresh={onRefresh} isLoading={isLoading}
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {!isOnline ? (
          <View style={styles.offlineWarningBox}>
            <AppIcon name="portable_wifi_off" size={20} color={palette.error} />
            <Text style={[typography.bodySm, styles.offlineWarningText]}>
              You are currently Offline. Go Online on the Home tab to view active delivery routes and accept assignments.
            </Text>
          </View>
        ) : null}

        {offlineNotice || syncError ? (
          <View style={styles.offlineWarningBox}>
            <AppIcon name="info" size={20} color={palette.error} />
            <Text style={[typography.bodySm, styles.offlineWarningText]}>
              {offlineNotice ?? syncError}
            </Text>
          </View>
        ) : null}

        {matchingAssignments.length === 0 ? (
          <EmptyState
            icon="local_shipping"
            title={!isOnline && filterTab !== 'completed' ? 'You are Offline' : 'No deliveries in this filter'}
            description={
              !isOnline && filterTab !== 'completed'
                ? 'Switch your status to Online on the Home tab to view active delivery routes and accept requests.'
                : 'Switch tabs or stay online to receive incoming grocery orders.'
            }
          />
        ) : (
          matchingAssignments.map((assignment) => (
            <View key={assignment.id} style={styles.card}>
              <View style={styles.cardTop}>
                <View>
                  <View style={styles.codeRow}>
                    <Text style={[typography.monoMd, styles.primaryText]}>
                      {assignment.orderNumber}
                    </Text>
                    <StatusBadge
                      label={assignment.status === 'completed' ? 'Delivered' : assignment.tagLabel}
                      tone={
                        assignment.status === 'completed'
                          ? 'primary'
                          : assignment.tagLabel.includes('Multi-Shop')
                            ? 'accent'
                            : assignment.tagLabel === 'Group Deal'
                              ? 'primary'
                              : 'neutral'
                      }
                      pill
                    />
                  </View>
                  <Text style={[typography.bodySm, typography.tabular, styles.subtitle, styles.mt4]}>
                    {assignment.packageSummary}
                  </Text>
                </View>

                <View style={styles.rightPayout}>
                  <Text style={[typography.headlineMd, typography.tabular, styles.primaryText]}>
                    {formatRupees(assignment.payoutAmount)}
                  </Text>
                  <Text style={[typography.bodySm, typography.tabular, styles.subtitle]}>
                    {assignment.totalDistanceKm} km total
                  </Text>
                </View>
              </View>

              <View style={styles.routeBox}>
                <View style={styles.routeRow}>
                  <AppIcon name="storefront" size={18} color={palette.primary} />
                  <View style={styles.routeTextCol}>
                    <Text style={[typography.labelMd, styles.title]}>
                      {assignment.pickupShopName}
                    </Text>
                    <Text style={[typography.bodySm, styles.subtitle]}>
                      {assignment.pickupAddressLine}
                    </Text>
                  </View>
                </View>
                <View style={styles.routeRow}>
                  <AppIcon name="location_on" size={18} color={palette.secondary} />
                  <View style={styles.routeTextCol}>
                    <Text style={[typography.labelMd, styles.title]}>
                      {assignment.dropTitle}
                    </Text>
                    <Text style={[typography.bodySm, styles.subtitle]}>
                      {assignment.dropAddressLine}
                    </Text>
                  </View>
                </View>
              </View>

              {assignment.status === 'new' ? (
                <View style={styles.threeColBtns}>
                  <ActionButton
                    label="Reject"
                    variant="destructive"
                    compact
                    onPress={() => rejectAssignment(assignment.id)}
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
                    label={isOnline ? 'Accept' : 'Offline'}
                    disabled={!isOnline}
                    variant={isOnline ? 'primary' : 'neutral'}
                    compact
                    onPress={() => handleAccept(assignment.id)}
                    style={styles.flexBtn}
                  />
                </View>
              ) : assignment.status === 'active' ? (
                <ActionButton
                  label={isOnline ? 'Open Active Route' : 'Offline'}
                  disabled={!isOnline}
                  variant={isOnline ? 'primary' : 'neutral'}
                  icon="navigation"
                  compact
                  onPress={() => {
                    if (isOnline) {
                      router.push('/(delivery)/active-map');
                    } else {
                      setOfflineNotice('You are currently Offline. Switch duty status to Online to navigate active routes.');
                    }
                  }}
                />
              ) : (
                <ActionButton
                  label="Delivered"
                  variant="soft"
                  icon="check_circle"
                  compact
                  disabled
                  onPress={() => {}}
                />
              )}
            </View>
          ))
        )}
      </RefreshableScrollView>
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
  offlineWarningBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
    backgroundColor: palette.errorContainer,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
  },
  offlineWarningText: {
    flex: 1,
    color: palette.onErrorContainer,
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
