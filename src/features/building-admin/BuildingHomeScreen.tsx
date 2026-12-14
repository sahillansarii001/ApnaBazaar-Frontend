import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ActionButton } from '@/components/buttons/ActionButton';
import { IconCircleButton } from '@/components/buttons/IconCircleButton';
import { MetricCard } from '@/components/cards/MetricCard';
import { AppIcon } from '@/components/common/AppIcon';
import { StatusBadge } from '@/components/common/StatusBadge';
import { appEnv } from '@/constants/env';
import { useBuildingAdminStore } from '@/store/buildingAdminStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';

export function BuildingHomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const buildingName = useBuildingAdminStore((state) => state.buildingName);
  const societyFullName = useBuildingAdminStore((state) => state.societyFullName);
  const adminName = useBuildingAdminStore((state) => state.adminName);
  const totalFlatsCount = useBuildingAdminStore((state) => state.totalFlatsCount);
  const verifiedResidentsCount = useBuildingAdminStore((state) => state.verifiedResidentsCount);
  const floors = useBuildingAdminStore((state) => state.floors);
  const residents = useBuildingAdminStore((state) => state.residents);
  const windows = useBuildingAdminStore((state) => state.windows);
  const floorDeliveries = useBuildingAdminStore((state) => state.floorDeliveries);

  const pendingResidents = residents.filter(
    (residentRequest) => residentRequest.status === 'pending'
  );
  const firstPendingResident = pendingResidents[0];
  const morningDeliveryWindow = windows[0];
  const adminFirstName = adminName.split(' ')[0] ?? 'Ramesh';
  const adminInitials = adminName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
  const scheduledDeliveriesTotal = windows.reduce(
    (sum, item) => sum + item.bookedCount,
    0
  );
  const liveIncomingDeliveries = floorDeliveries.filter(
    (item) => item.status === 'Out for Delivery' || item.status === 'Pending'
  ).length;

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 10) }]}>
        <View style={styles.headerLeft}>
          <View style={styles.avatar}>
            <Text style={[typography.labelMd, styles.onPrimaryText]}>{adminInitials || 'RK'}</Text>
          </View>
          <View style={styles.headerMeta}>
            <Text style={[typography.bodySm, styles.subtitle]}>
              Good Morning, {adminFirstName}
            </Text>
            <Text style={[typography.titleMd, styles.title]} numberOfLines={1}>
              {societyFullName || buildingName}
            </Text>
          </View>
        </View>

        <View style={styles.headerRight}>
          <StatusBadge label="Verified" tone="soft" pill />
          <IconCircleButton
            icon="notifications"
            onPress={() => router.push('/(building-admin)/announcements')}
            accessibilityLabel="Notifications"
            filledSurface
            showDot
          />
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.grid}>
          <View style={styles.gridRow}>
            <MetricCard
              label="TOTAL FLATS"
              value={appEnv.useMockData ? '48' : String(totalFlatsCount)}
              subtitle={`${appEnv.useMockData ? floors.length + 1 : floors.length} Floors`}
              onPress={() => router.push('/(building-admin)/floors-flats')}
            />
            <MetricCard
              label="RESIDENTS"
              value={appEnv.useMockData ? '41' : String(verifiedResidentsCount)}
              valueColor={palette.primary}
              subtitle="Verified"
              subtitleColor={palette.primary}
              onPress={() => router.push('/(building-admin)/residents')}
            />
          </View>
          <View style={styles.gridRow}>
            <MetricCard
              label="PENDING APPROVALS"
              value={String(
                appEnv.useMockData ? pendingResidents.length + 1 : pendingResidents.length
              )}
              trailingSlot={<StatusBadge label="Review" tone="accent" pill />}
              onPress={() => router.push('/(building-admin)/residents')}
            />
            <MetricCard
              label="TODAY'S DELIVERIES"
              value={appEnv.useMockData ? '14' : String(scheduledDeliveriesTotal)}
              valueColor={palette.primary}
              subtitle={appEnv.useMockData ? '6 active' : `${liveIncomingDeliveries} active`}
              onPress={() => router.push('/(building-admin)/deliveries')}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[typography.titleMd, styles.title]}>Quick Actions</Text>
          <View style={styles.grid}>
            <View style={styles.gridRow}>
              <Pressable
                onPress={() => router.push('/(building-admin)/floors-flats')}
                style={styles.quickBtn}
              >
                <AppIcon name="domain" size={20} color={palette.primary} />
                <Text style={[typography.labelMd, styles.title]}>Manage Flats</Text>
              </Pressable>
              <Pressable
                onPress={() => router.push('/(building-admin)/residents')}
                style={styles.quickBtn}
              >
                <AppIcon name="how_to_reg" size={20} color={palette.primary} />
                <Text style={[typography.labelMd, styles.title]}>Approve Requests</Text>
              </Pressable>
            </View>
            <View style={styles.gridRow}>
              <Pressable
                onPress={() => router.push('/(building-admin)/deliveries')}
                style={styles.quickBtn}
              >
                <AppIcon name="local_shipping" size={20} color={palette.primary} />
                <Text style={[typography.labelMd, styles.title]}>View Deliveries</Text>
              </Pressable>
              <Pressable
                onPress={() => router.push('/(building-admin)/announcements')}
                style={styles.quickBtn}
              >
                <AppIcon name="campaign" size={20} color={palette.primary} />
                <Text style={[typography.labelMd, styles.title]}>Announce</Text>
              </Pressable>
            </View>
          </View>
        </View>

        {morningDeliveryWindow ? (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={[typography.titleMd, styles.title]}>Next Coordination Window</Text>
              <Pressable onPress={() => router.push('/(building-admin)/deliveries')}>
                <Text style={[typography.labelMd, styles.primaryText]}>Schedule →</Text>
              </Pressable>
            </View>
            <View style={styles.windowBox}>
              <View style={styles.windowText}>
                <Text style={[typography.labelMd, styles.title]}>
                  {morningDeliveryWindow.title}
                </Text>
                <Text style={[typography.bodySm, styles.subtitle]}>
                  {morningDeliveryWindow.bookedCount} scheduled deliveries • Gate 1 Entry
                </Text>
              </View>
              <StatusBadge label={morningDeliveryWindow.status} tone="primary" pill />
            </View>
          </View>
        ) : null}

        {firstPendingResident ? (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <Text style={[typography.titleMd, styles.title]}>
                Pending Resident Approvals
              </Text>
              <Pressable onPress={() => router.push('/(building-admin)/residents')}>
                <Text style={[typography.labelMd, styles.primaryText]}>
                  View all (
                  {appEnv.useMockData ? pendingResidents.length + 1 : pendingResidents.length})
                </Text>
              </Pressable>
            </View>
            <View style={styles.pendingRow}>
              <View style={styles.pendingMeta}>
                <Text style={[typography.labelMd, styles.title]} numberOfLines={1}>
                  {firstPendingResident.fullName} • {firstPendingResident.flatInfo}
                </Text>
                <Text style={[typography.bodySm, styles.subtitle]}>
                  {firstPendingResident.documentNote}
                </Text>
              </View>
              <ActionButton
                label="Review"
                compact
                onPress={() => router.push('/(building-admin)/residents')}
              />
            </View>
          </View>
        ) : null}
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
    flex: 1,
    minWidth: 0,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: radii.full,
    backgroundColor: palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  onPrimaryText: {
    color: palette.onPrimary,
  },
  headerMeta: {
    flex: 1,
    minWidth: 0,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
  },
  title: {
    color: palette.onSurface,
    flexShrink: 1,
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
  grid: {
    gap: spacing.gutterMd,
  },
  gridRow: {
    flexDirection: 'row',
    gap: spacing.gutterSm,
  },
  section: {
    gap: spacing.gutterSm,
  },
  quickBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    ...cardElevation,
  },
  card: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    gap: spacing.gutterSm,
    ...cardElevation,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  windowBox: {
    backgroundColor: palette.surfaceContainerLow,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.md,
    padding: spacing.gutterSm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  windowText: {
    flex: 1,
  },
  pendingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
    paddingTop: 4,
  },
  pendingMeta: {
    flex: 1,
    minWidth: 0,
  },
});
