import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MetricCard } from '@/components/cards/MetricCard';
import { StatusBadge } from '@/components/common/StatusBadge';
import { useSuperAdminStore } from '@/store/superAdminStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import { formatRupees } from '@/utils/formatters';
import { RefreshableScrollView } from '@/components/common/RefreshableScrollView';
import { useWorkspaceRefresh } from '@/hooks/useWorkspaceRefresh';

export function SuperAdminAnalyticsScreen() {
  const insets = useSafeAreaInsets();
  const topShops = useSuperAdminStore((state) => state.topShops);
  const platformStats = useSuperAdminStore((state) => state.platformStats);
  const orders = useSuperAdminStore((state) => state.orders);

  const gmvValue = platformStats?.totalRevenue ?? orders.reduce((sum, o) => sum + o.amount, 0);
  const commissionValue = Math.round(gmvValue * 0.04);
  const totalOrders = platformStats?.totalOrders ?? orders.length;
  const groupOrdersCount = orders.filter((order) => order.isGroupOrder).length;
  const groupSharePercent =
    platformStats?.groupSharePercent ??
    (totalOrders > 0 ? Math.round((groupOrdersCount / totalOrders) * 1000) / 10 : 0);
  const activeGroupDealsCount = platformStats?.activeGroupDealsCount ?? 0;
  const customersCount = platformStats?.customersCount ?? 0;
  const pendingRefundsCount = platformStats?.pendingRefundsCount ?? 0;

  const { refreshing, onRefresh, isLoading } = useWorkspaceRefresh();


  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 10) }]}>
        <View>
          <Text style={[typography.titleLg, styles.title]}>Analytics &amp; Reports</Text>
          <Text style={[typography.bodySm, styles.subtitle]}>
            Dec 2026 • Platform Overview
          </Text>
        </View>
        <StatusBadge label="Live" tone="soft" pill />
      </View>

      <RefreshableScrollView refreshing={refreshing} onRefresh={onRefresh} isLoading={isLoading}
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroCard}>
          <Text style={[typography.labelMd, styles.heroLabel]}>Platform GMV</Text>
          <View style={styles.heroValueRow}>
            <Text style={[typography.displayLgMobile, typography.tabular, styles.heroValue]}>
              {formatRupees(gmvValue)}
            </Text>
            <StatusBadge label="All time" tone="primary" pill />
          </View>
          <Text style={[typography.bodySm, typography.tabular, styles.heroLabel]}>
            Platform Commission (4%): {formatRupees(commissionValue)}
          </Text>
        </View>

        <View style={styles.grid}>
          <View style={styles.gridRow}>
            <MetricCard
              label="GROUP BUY SHARE"
              value={`${groupSharePercent}%`}
              valueColor={palette.primary}
            />
            <MetricCard label="ACTIVE GROUP DEALS" value={String(activeGroupDealsCount)} />
          </View>
          <View style={styles.gridRow}>
            <MetricCard
              label="CUSTOMERS"
              value={String(customersCount)}
              valueColor={palette.primary}
            />
            <MetricCard label="PENDING REFUNDS" value={String(pendingRefundsCount)} />
          </View>
        </View>

        <View style={styles.card}>
          <Text style={[typography.titleMd, styles.title]}>Top-Performing Shops</Text>
          {topShops.map((shopRanking, shopIndex) => (
            <View
              key={shopRanking.id}
              style={[styles.shopRow, shopIndex > 0 && styles.shopDivider]}
            >
              <View style={styles.shopMeta}>
                <Text style={[typography.labelMd, styles.title]} numberOfLines={1}>
                  {shopRanking.rankTitle}
                </Text>
                <Text style={[typography.bodySm, typography.tabular, styles.subtitle]}>
                  {shopRanking.meta}
                </Text>
              </View>
              <Text style={[typography.labelMd, typography.tabular, styles.primaryText]}>
                {shopRanking.revenueText}
              </Text>
            </View>
          ))}
        </View>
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
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.pageMargin,
    gap: spacing.gutterLg,
    paddingBottom: spacing.gutterXl,
  },
  heroCard: {
    backgroundColor: palette.primary,
    borderRadius: radii.xl,
    padding: spacing.gutterLg,
    gap: spacing.gutterSm,
  },
  heroLabel: {
    color: palette.primaryContainer,
  },
  heroValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  heroValue: {
    color: palette.onPrimary,
  },
  grid: {
    gap: spacing.gutterMd,
  },
  gridRow: {
    flexDirection: 'row',
    gap: spacing.gutterMd,
  },
  card: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    gap: spacing.gutterMd,
    ...cardElevation,
  },
  shopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    gap: spacing.gutterSm,
  },
  shopDivider: {
    borderTopWidth: 1,
    borderTopColor: palette.outlineVariant,
  },
  shopMeta: {
    flex: 1,
    minWidth: 0,
  },
});
