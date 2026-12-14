import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ActionButton } from '@/components/buttons/ActionButton';
import { IconCircleButton } from '@/components/buttons/IconCircleButton';
import { BarChartCard } from '@/components/cards/BarChartCard';
import { MetricCard } from '@/components/cards/MetricCard';
import { BrandLockup } from '@/components/common/BrandLockup';
import { SectionHeader } from '@/components/common/SectionHeader';
import { StatusBadge } from '@/components/common/StatusBadge';
import { appEnv } from '@/constants/env';
import { useSuperAdminStore } from '@/store/superAdminStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import { formatRupees } from '@/utils/formatters';

export function SuperAdminHomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const vendorApplications = useSuperAdminStore((state) => state.vendorApplications);
  const gmvBars = useSuperAdminStore((state) => state.gmvBars);
  const orders = useSuperAdminStore((state) => state.orders);
  const platformStats = useSuperAdminStore((state) => state.platformStats);
  const supportTickets = useSuperAdminStore((state) => state.supportTickets);

  const nextPendingVendor = vendorApplications[0];
  const latestOrder = orders[0];
  const latestTicket = supportTickets[0];
  const isLive = !appEnv.useMockData && Boolean(platformStats);

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 10) }]}>
        <View style={styles.headerLeft}>
          <View style={styles.avatar}>
            <Text style={[typography.labelMd, styles.onPrimaryText]}>SA</Text>
          </View>
          <View>
            <Text style={[typography.bodySm, styles.subtitle]}>Good Morning, Admin</Text>
            <BrandLockup />
          </View>
        </View>
        <View style={styles.headerRight}>
          <StatusBadge label="Live" tone="soft" pill />
          <IconCircleButton
            icon="notifications"
            onPress={() => router.push('/(super-admin)/more')}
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
              label="TODAY'S REVENUE"
              value={isLive ? formatRupees(platformStats?.totalRevenue ?? 0) : '₹4,82,400'}
              valueColor={palette.primary}
              subtitle="+16%"
              subtitleColor={palette.primary}
              onPress={() => router.push('/(super-admin)/analytics')}
            />
            <MetricCard
              label="TOTAL ORDERS"
              value={isLive ? String(platformStats?.totalOrders ?? 0) : '1,428'}
              subtitle="Today"
              onPress={() => router.push('/(super-admin)/orders')}
            />
          </View>
          <View style={styles.gridRow}>
            <MetricCard
              label="CUSTOMERS"
              value={isLive ? String(platformStats?.customersCount ?? 0) : '24,810'}
              subtitle={isLive ? 'Registered' : '+142'}
              subtitleColor={palette.primary}
              onPress={() => router.push('/(super-admin)/customers')}
            />
            <MetricCard
              label="VENDORS"
              value={isLive ? String(platformStats?.vendorsCount ?? 0) : '312'}
              trailingSlot={
                <StatusBadge
                  label={`${isLive ? (platformStats?.pendingVendorsCount ?? 0) : 5} Pending`}
                  tone="accent"
                  pill
                />
              }
              onPress={() => router.push('/(super-admin)/vendor-verification')}
            />
          </View>
          <View style={styles.gridRow}>
            <MetricCard
              label="DELIVERY PARTNERS"
              value={isLive ? String(platformStats?.deliveryPartnersCount ?? 0) : '186'}
              subtitle={`${isLive ? (platformStats?.onlinePartnersCount ?? 0) : 112} Online`}
              subtitleColor={palette.primary}
              onPress={() => router.push('/(super-admin)/more')}
            />
            <MetricCard
              label="ACTIVE GROUP DEALS"
              value={isLive ? String(platformStats?.activeGroupDealsCount ?? 0) : '48'}
              valueColor={palette.primary}
              subtitle={isLive ? 'Live campaigns' : '920 buyers'}
              onPress={() => router.push('/(super-admin)/more')}
            />
          </View>
        </View>

        <BarChartCard
          title="Daily Platform GMV"
          subtitle="Individual vs. Group Deal volume"
          rightSlot={
            <Pressable onPress={() => router.push('/(super-admin)/analytics')}>
              <Text style={[typography.labelMd, styles.primaryText]}>Reports →</Text>
            </Pressable>
          }
          bars={gmvBars.map((gmvBar) => ({
            label: gmvBar.label,
            heightPercent: gmvBar.heightPercent,
            color: gmvBar.color,
          }))}
        />

        {nextPendingVendor ? (
          <View style={styles.section}>
            <SectionHeader
              title="Pending Vendor Approvals"
              actionLabel={`Review (${isLive ? (platformStats?.pendingVendorsCount ?? vendorApplications.length) : 5})`}
              onActionPress={() => router.push('/(super-admin)/vendor-verification')}
            />

            <View style={styles.approvalCard}>
              <View style={styles.approvalInfo}>
                <View style={styles.approvalTitleRow}>
                  <Text style={[typography.titleMd, styles.title]} numberOfLines={1}>
                    {nextPendingVendor.shopName}
                  </Text>
                  <StatusBadge
                    label={
                      nextPendingVendor.status === 'approved'
                        ? 'Approved'
                        : nextPendingVendor.status === 'rejected'
                          ? 'Rejected'
                          : 'KYC Ready'
                    }
                    tone={nextPendingVendor.status === 'approved' ? 'primary' : 'accent'}
                    pill
                  />
                </View>
                <Text style={[typography.bodySm, styles.subtitle]}>
                  {nextPendingVendor.ownerName} • {nextPendingVendor.address}
                </Text>
              </View>
              <ActionButton
                label="Verify"
                compact
                onPress={() => router.push('/(super-admin)/vendor-verification')}
              />
            </View>
          </View>
        ) : null}

        <View style={styles.card}>
          <SectionHeader
            title="Platform Activity"
            actionLabel="All Orders"
            onActionPress={() => router.push('/(super-admin)/orders')}
          />

          <View style={styles.activityRow}>
            <View style={styles.activityText}>
              <Text style={[typography.labelMd, styles.title]} numberOfLines={1}>
                {latestOrder
                  ? `Order ${latestOrder.orderNumber} • ${latestOrder.shopSummary}`
                  : 'Order #AB-8492 • Sharma Grocery'}
              </Text>
              <Text style={[typography.bodySm, styles.subtitle]}>
                {latestOrder
                  ? `${latestOrder.customerName} • ${latestOrder.paymentLabel}`
                  : 'Sahil Verma • Group Deal • Paid (UPI)'}
              </Text>
            </View>
            <Text style={[typography.labelMd, typography.tabular, styles.primaryText]}>
              {latestOrder ? formatRupees(latestOrder.amount) : '₹352'}
            </Text>
          </View>

          <View style={[styles.activityRow, styles.activityDivider]}>
            <View style={styles.activityText}>
              <Text style={[typography.labelMd, styles.title]} numberOfLines={1}>
                {latestTicket
                  ? `Ticket ${latestTicket.ticketCode} • ${latestTicket.subject}`
                  : 'Ticket #TKT-204 • Missing item'}
              </Text>
              <Text style={[typography.bodySm, styles.subtitle]}>
                {latestTicket ? `${latestTicket.priority} Priority` : 'High Priority • Order #AB-8441'}
              </Text>
            </View>
            <StatusBadge label={latestTicket?.status ?? 'Open'} tone="error" pill />
          </View>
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
    gap: spacing.gutterSm,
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
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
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
  approvalCard: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterMd,
    ...cardElevation,
  },
  approvalInfo: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
  approvalTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
  },
  card: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    gap: spacing.gutterSm,
    ...cardElevation,
  },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    gap: spacing.gutterSm,
  },
  activityDivider: {
    borderTopWidth: 1,
    borderTopColor: palette.outlineVariant,
  },
  activityText: {
    flex: 1,
    minWidth: 0,
  },
});
