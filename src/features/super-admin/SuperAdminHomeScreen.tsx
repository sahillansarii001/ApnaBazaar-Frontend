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
  const customers = useSuperAdminStore((state) => state.customers);
  const deliveryPartners = useSuperAdminStore((state) => state.deliveryPartners);
  const groupCampaigns = useSuperAdminStore((state) => state.groupCampaigns);

  const pendingApplications = vendorApplications.filter((v) => v.status === 'pending');
  const nextPendingVendor = pendingApplications[0];
  const latestOrder = orders[0];
  const latestTicket = supportTickets[0];

  const totalRevenue = platformStats?.totalRevenue ?? orders.reduce((sum, o) => sum + o.amount, 0);
  const totalOrders = platformStats?.totalOrders ?? orders.length;
  const customersCount = platformStats?.customersCount ?? customers.length;
  const vendorsCount = platformStats?.vendorsCount ?? vendorApplications.length;
  const pendingVendorsCount =
    platformStats?.pendingVendorsCount ?? pendingApplications.length;
  const deliveryPartnersCount = platformStats?.deliveryPartnersCount ?? deliveryPartners.length;
  const onlinePartnersCount =
    platformStats?.onlinePartnersCount ??
    deliveryPartners.filter((d) => d.isOnline).length;
  const activeGroupDealsCount =
    platformStats?.activeGroupDealsCount ??
    groupCampaigns.filter((c) => c.status === 'ACTIVE' || c.status === 'active').length;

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
              value={formatRupees(totalRevenue)}
              valueColor={palette.primary}
              subtitle="+16%"
              subtitleColor={palette.primary}
              onPress={() => router.push('/(super-admin)/analytics')}
            />
            <MetricCard
              label="TOTAL ORDERS"
              value={totalOrders > 0 ? totalOrders.toLocaleString('en-IN') : '0'}
              subtitle="Today"
              onPress={() => router.push('/(super-admin)/orders')}
            />
          </View>
          <View style={styles.gridRow}>
            <MetricCard
              label="CUSTOMERS"
              value={customersCount > 0 ? customersCount.toLocaleString('en-IN') : '0'}
              subtitle="+142"
              subtitleColor={palette.primary}
              onPress={() => router.push('/(super-admin)/customers')}
            />
            <MetricCard
              label="VENDORS"
              value={vendorsCount > 0 ? vendorsCount.toLocaleString('en-IN') : '0'}
              trailingSlot={
                <StatusBadge
                  label={`${pendingVendorsCount} Pending`}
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
              value={deliveryPartnersCount > 0 ? deliveryPartnersCount.toLocaleString('en-IN') : '0'}
              subtitle={`${onlinePartnersCount} Online`}
              subtitleColor={palette.primary}
              onPress={() => router.push('/(super-admin)/more')}
            />
            <MetricCard
              label="ACTIVE GROUP DEALS"
              value={activeGroupDealsCount > 0 ? activeGroupDealsCount.toLocaleString('en-IN') : '0'}
              valueColor={palette.primary}
              subtitle="Live campaigns"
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
              actionLabel={`Review (${pendingVendorsCount})`}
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
                  : 'No recent orders'}
              </Text>
              <Text style={[typography.bodySm, styles.subtitle]}>
                {latestOrder
                  ? `${latestOrder.customerName} • ${latestOrder.paymentLabel}`
                  : 'System active'}
              </Text>
            </View>
            <Text style={[typography.labelMd, typography.tabular, styles.primaryText]}>
              {latestOrder ? formatRupees(latestOrder.amount) : '₹0'}
            </Text>
          </View>

          <View style={[styles.activityRow, styles.activityDivider]}>
            <View style={styles.activityText}>
              <Text style={[typography.labelMd, styles.title]} numberOfLines={1}>
                {latestTicket
                  ? `Ticket ${latestTicket.ticketCode} • ${latestTicket.subject}`
                  : 'No open support tickets'}
              </Text>
              <Text style={[typography.bodySm, styles.subtitle]}>
                {latestTicket ? `${latestTicket.priority} Priority` : 'All issues resolved'}
              </Text>
            </View>
            <StatusBadge label={latestTicket?.status ?? 'Open'} tone={latestTicket ? 'error' : 'soft'} pill />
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
