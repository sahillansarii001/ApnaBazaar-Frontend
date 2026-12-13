import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ActionButton } from '@/components/ActionButton';
import { AppIcon } from '@/components/AppIcon';
import { MetricCard } from '@/components/MetricCard';
import { IconCircleButton } from '@/components/ScreenHeader';
import { StatusBadge } from '@/components/StatusBadge';
import { stitchImages } from '@/constants/stitchImages';
import { useDeliveryStore } from '@/store/deliveryStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import { formatRupees } from '@/utils/formatters';

export function DeliveryHomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const isOnline = useDeliveryStore((state) => state.isOnline);
  const todayDeliveries = useDeliveryStore((state) => state.todayDeliveries);
  const todayEarnings = useDeliveryStore((state) => state.todayEarnings);
  const completedOrders = useDeliveryStore((state) => state.completedOrders);
  const assignments = useDeliveryStore((state) => state.assignments);
  const toggleOnline = useDeliveryStore((state) => state.toggleOnline);
  const acceptAssignment = useDeliveryStore((state) => state.acceptAssignment);

  const activeJob = assignments.find((job) => job.status === 'active') ?? assignments[0];
  const newJobs = assignments.filter((job) => job.status === 'new');
  const nextRequest = newJobs[0];

  return (
    <View style={styles.screen}>
      {/* Top Header */}
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 10) }]}>
        <View style={styles.headerLeft}>
          <Image
            source={stitchImages.deliveryPartnerVikram}
            style={styles.avatar}
            contentFit="cover"
          />
          <View style={styles.partnerMeta}>
            <Text style={[typography.bodySm, styles.subtitle]}>Good Morning!</Text>
            <Text style={[typography.titleMd, styles.title]} numberOfLines={1}>
              Vikram Singh
            </Text>
          </View>
        </View>

        <View style={styles.headerRight}>
          <View
            style={[
              styles.onlinePill,
              !isOnline && { backgroundColor: palette.errorContainer },
            ]}
          >
            <View
              style={[
                styles.dot,
                { backgroundColor: isOnline ? palette.primary : palette.error },
              ]}
            />
            <Text
              style={[
                typography.labelMd,
                { color: isOnline ? palette.primary : palette.onErrorContainer },
              ]}
            >
              {isOnline ? 'Online' : 'Offline'}
            </Text>
          </View>
          <IconCircleButton
            icon="notifications"
            onPress={() => router.push('/(delivery)/requests')}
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
        {/* Go Online / Offline Action Card */}
        <View
          style={[
            styles.dutyCard,
            !isOnline && { backgroundColor: palette.onSurface },
          ]}
        >
          <View style={styles.dutyTextCol}>
            <Text style={[typography.labelSm, styles.dutyZone]}>INDIRANAGAR ZONE</Text>
            <Text style={[typography.titleLg, styles.dutyTitle]}>
              {isOnline ? 'You are Online' : 'You are Offline'}
            </Text>
            <Text style={[typography.bodySm, styles.dutySub]}>
              {isOnline
                ? 'Receiving nearby shop orders'
                : 'Go online to accept nearby deliveries'}
            </Text>
          </View>
          <Pressable onPress={toggleOnline} style={styles.dutyToggleBtn}>
            <AppIcon name="power_settings_new" size={18} color={palette.primary} />
            <Text style={[typography.labelMd, styles.primaryText]}>
              {isOnline ? 'Go Offline' : 'Go Online'}
            </Text>
          </Pressable>
        </View>

        {/* 2x2 KPI Grid */}
        <View style={styles.kpiGrid}>
          <View style={styles.kpiRow}>
            <MetricCard
              label="TODAY'S DELIVERIES"
              value={String(todayDeliveries)}
              subtitle="28.4 km"
              subtitleColor={palette.primary}
            />
            <MetricCard
              label="TODAY'S EARNINGS"
              value={formatRupees(todayEarnings)}
              valueColor={palette.primary}
              subtitle="+₹90 tip"
              subtitleColor={palette.primary}
              onPress={() => router.push('/(delivery)/earnings')}
            />
          </View>
          <View style={styles.kpiRow}>
            <MetricCard
              label="COMPLETED ORDERS"
              value={String(completedOrders)}
              subtitle="100% on-time"
            />
            <MetricCard
              label="PENDING ASSIGNMENTS"
              value={String(newJobs.length)}
              trailingSlot={<StatusBadge label="Nearby" tone="accent" pill />}
              onPress={() => router.push('/(delivery)/requests')}
            />
          </View>
        </View>

        {/* Active Delivery Card */}
        {activeJob && activeJob.status === 'active' ? (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[typography.titleMd, styles.title]}>Active Delivery</Text>
              <Pressable onPress={() => router.push('/(delivery)/active-map')}>
                <Text style={[typography.labelMd, styles.primaryText]}>Open Map</Text>
              </Pressable>
            </View>
            <View style={styles.card}>
              <View style={styles.jobTopRow}>
                <View style={styles.jobInfo}>
                  <View style={styles.tagRow}>
                    <Text style={[typography.monoMd, styles.primaryText]}>
                      {activeJob.orderNumber}
                    </Text>
                    <StatusBadge label={activeJob.tagLabel} tone="primary" pill />
                  </View>
                  <Text style={[typography.titleMd, styles.title]}>
                    {activeJob.pickupShopName}
                  </Text>
                  <Text style={[typography.bodySm, styles.subtitle]}>
                    Drop: {activeJob.dropCustomerName} • Flat 402, Green Park
                  </Text>
                </View>
                <View style={styles.jobRight}>
                  <Text style={[typography.titleMd, typography.tabular, styles.primaryText]}>
                    {formatRupees(activeJob.payoutAmount)}
                  </Text>
                  <Text style={[typography.bodySm, typography.tabular, styles.subtitle]}>
                    {activeJob.packageSummary}
                  </Text>
                </View>
              </View>

              <View style={styles.actionsGrid}>
                <ActionButton
                  label="Navigate"
                  icon="navigation"
                  compact
                  onPress={() => router.push('/(delivery)/active-map')}
                  style={styles.flexBtn}
                />
                <ActionButton
                  label="Scan Pickup"
                  icon="qr_code_scanner"
                  variant="neutral"
                  compact
                  onPress={() => router.push('/(delivery)/shop-pickup')}
                  style={styles.flexBtn}
                />
              </View>
            </View>
          </View>
        ) : null}

        {/* New Delivery Request Preview */}
        {nextRequest ? (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[typography.titleMd, styles.title]}>New Delivery Request</Text>
              <Pressable onPress={() => router.push('/(delivery)/requests')}>
                <Text style={[typography.labelMd, styles.primaryText]}>
                  View all ({newJobs.length})
                </Text>
              </Pressable>
            </View>
            <View style={styles.card}>
              <View style={styles.jobTopRow}>
                <View style={styles.jobInfo}>
                  <View style={styles.tagRow}>
                    <Text style={[typography.monoMd, styles.subtitle]}>
                      {nextRequest.orderNumber}
                    </Text>
                    <StatusBadge label="2 Shops" tone="accent" pill />
                  </View>
                  <Text style={[typography.titleMd, styles.title]}>
                    {nextRequest.pickupShopName}
                  </Text>
                  <Text style={[typography.bodySm, styles.subtitle]}>
                    Pickup 0.9 km • Drop: Domlur • 3.4 km
                  </Text>
                </View>
                <View style={styles.jobRight}>
                  <Text style={[typography.titleMd, typography.tabular, styles.primaryText]}>
                    {formatRupees(nextRequest.payoutAmount)}
                  </Text>
                  <Text style={[typography.bodySm, typography.tabular, styles.subtitle]}>
                    ~{nextRequest.estMinutes} mins
                  </Text>
                </View>
              </View>

              <View style={styles.actionsGrid}>
                <ActionButton
                  label="View Details"
                  variant="neutral"
                  compact
                  onPress={() => router.push('/(delivery)/requests')}
                  style={styles.flexBtn}
                />
                <ActionButton
                  label="Accept Delivery"
                  compact
                  onPress={() => {
                    acceptAssignment(nextRequest.id);
                    router.push('/(delivery)/active-map');
                  }}
                  style={styles.flexBtn}
                />
              </View>
            </View>
          </View>
        ) : null}

        {/* Daily Performance Summary */}
        <View style={styles.performanceCard}>
          <View style={styles.perfText}>
            <Text style={[typography.labelSm, styles.perfLabel]}>DAILY PERFORMANCE</Text>
            <Text style={[typography.titleMd, styles.title]}>4.9 ★ Partner Rating</Text>
            <Text style={[typography.bodySm, styles.subtitle]}>
              5.2 hrs online • ₹280 away from bonus
            </Text>
          </View>
          <ActionButton
            label="Earnings →"
            variant="soft"
            compact
            onPress={() => router.push('/(delivery)/earnings')}
          />
        </View>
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
    gap: spacing.gutterMd,
    flex: 1,
    minWidth: 0,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
  },
  partnerMeta: {
    flex: 1,
    minWidth: 0,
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
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
  },
  onlinePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.full,
    backgroundColor: palette.primarySoft,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: radii.full,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.pageMargin,
    gap: spacing.gutterLg,
    paddingBottom: spacing.gutterXl,
  },
  dutyCard: {
    backgroundColor: palette.primary,
    borderRadius: radii.xl,
    padding: spacing.gutterLg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterMd,
  },
  dutyTextCol: {
    flex: 1,
  },
  dutyZone: {
    color: palette.primaryContainer,
    letterSpacing: 0.6,
  },
  dutyTitle: {
    color: palette.onPrimary,
    marginTop: 2,
  },
  dutySub: {
    color: palette.primaryContainer,
    marginTop: 2,
  },
  dutyToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: 10,
    borderRadius: radii.md,
    backgroundColor: palette.surface,
  },
  kpiGrid: {
    gap: spacing.gutterMd,
  },
  kpiRow: {
    flexDirection: 'row',
    gap: spacing.gutterMd,
  },
  section: {
    gap: spacing.gutterSm,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  card: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    gap: spacing.gutterMd,
    ...cardElevation,
  },
  jobTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  jobInfo: {
    flex: 1,
    gap: 4,
  },
  tagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
  },
  jobRight: {
    alignItems: 'flex-end',
  },
  actionsGrid: {
    flexDirection: 'row',
    gap: spacing.gutterSm,
  },
  flexBtn: {
    flex: 1,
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
  perfText: {
    flex: 1,
    gap: 2,
  },
  perfLabel: {
    color: palette.onSurfaceVariant,
  },
});
