import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BarChartCard } from '@/components/cards/BarChartCard';
import { MetricCard } from '@/components/cards/MetricCard';
import { AppIcon } from '@/components/common/AppIcon';
import { StatusBadge } from '@/components/common/StatusBadge';
import { useDeliveryStore } from '@/store/deliveryStore';
import { useSessionStore } from '@/store/sessionStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import { formatRupees } from '@/utils/formatters';
import { RefreshableScrollView } from '@/components/common/RefreshableScrollView';
import { useWorkspaceRefresh } from '@/hooks/useWorkspaceRefresh';

export function DeliveryEarningsScreen() {
  const insets = useSafeAreaInsets();
  const partnerName = useSessionStore((state) => state.session?.fullName ?? 'Delivery Partner');
  const availableBalance = useDeliveryStore((state) => state.availableBalance);
  const todayEarnings = useDeliveryStore((state) => state.todayEarnings);
  const completedOrders = useDeliveryStore((state) => state.completedOrders);
  const weeklyTrend = useDeliveryStore((state) => state.weeklyTrend);
  const payouts = useDeliveryStore((state) => state.payouts);
  const withdrawPayout = useDeliveryStore((state) => state.withdrawPayout);

  const { refreshing, onRefresh, isLoading } = useWorkspaceRefresh();


  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 10) }]}>
        <View>
          <Text style={[typography.titleLg, styles.title]}>Partner Earnings</Text>
          <Text style={[typography.bodySm, styles.subtitle]}>{partnerName} • Dec 2026</Text>
        </View>
        <StatusBadge label="KYC Verified" tone="soft" pill />
      </View>

      <RefreshableScrollView refreshing={refreshing} onRefresh={onRefresh} isLoading={isLoading}
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroCard}>
          <View style={styles.heroTopRow}>
            <Text style={[typography.labelMd, styles.heroSub]}>Available Balance</Text>
            <AppIcon
              name="account_balance_wallet"
              size={22}
              color={palette.primaryContainer}
            />
          </View>
          <Text style={[typography.displayLgMobile, typography.tabular, styles.heroValue]}>
            {formatRupees(availableBalance)}
          </Text>
          <View style={styles.heroFooter}>
            <Text style={[typography.bodySm, styles.heroSub]}>
              Next auto-payout: Mon, 9 AM
            </Text>
            <Pressable
              onPress={withdrawPayout}
              disabled={availableBalance <= 0}
              style={[styles.withdrawBtn, availableBalance <= 0 && { opacity: 0.6 }]}
            >
              <Text style={[typography.labelMd, styles.primaryText]}>
                {availableBalance > 0 ? 'Withdraw' : 'Requested'}
              </Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.grid}>
          <View style={styles.gridRow}>
            <MetricCard
              label="TODAY'S EARNINGS"
              value={formatRupees(todayEarnings)}
              valueColor={palette.primary}
            />
            <MetricCard label="AVAILABLE BALANCE" value={formatRupees(availableBalance)} />
          </View>
          <View style={styles.gridRow}>
            <MetricCard
              label="COMPLETED TRIPS"
              value={String(completedOrders)}
            />
            <MetricCard
              label="PENDING PAYOUTS"
              value={formatRupees(Math.max(0, availableBalance))}
            />
          </View>
        </View>

        {weeklyTrend.length > 0 ? (
          <BarChartCard
            title="Weekly Trend"
            subtitle={`Available balance: ${formatRupees(availableBalance)}`}
            rightSlot={<StatusBadge label="Weekly" tone="accent" pill />}
            bars={weeklyTrend.map((dayEntry) => ({
              label: dayEntry.day,
              heightPercent: dayEntry.heightPercent,
              color: dayEntry.color,
            }))}
          />
        ) : null}

        <View style={styles.card}>
          <Text style={[typography.titleMd, styles.title]}>
            Recent Deliveries &amp; Payouts
          </Text>
          {payouts.map((payoutEntry, entryIndex) => (
            <View
              key={payoutEntry.id}
              style={[styles.txRow, entryIndex > 0 && styles.txDivider]}
            >
              <View style={styles.txMeta}>
                <Text style={[typography.labelMd, styles.title]} numberOfLines={1}>
                  {payoutEntry.title}
                </Text>
                <Text style={[typography.bodySm, styles.subtitle]}>
                  {payoutEntry.subtitle}
                </Text>
              </View>
              <Text
                style={[
                  typography.labelMd,
                  typography.tabular,
                  { color: payoutEntry.amount >= 0 ? palette.primary : palette.onSurface },
                ]}
              >
                {payoutEntry.amount >= 0
                  ? `+${formatRupees(payoutEntry.amount)}`
                  : formatRupees(payoutEntry.amount)}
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
    gap: spacing.gutterMd,
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroSub: {
    color: palette.primaryContainer,
  },
  heroValue: {
    color: palette.onPrimary,
  },
  heroFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.gutterSm,
    borderTopWidth: 1,
    borderTopColor: palette.secondary,
  },
  withdrawBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: radii.md,
    backgroundColor: palette.surface,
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
    gap: spacing.gutterSm,
    ...cardElevation,
  },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    gap: spacing.gutterSm,
  },
  txDivider: {
    borderTopWidth: 1,
    borderTopColor: palette.outlineVariant,
  },
  txMeta: {
    flex: 1,
    minWidth: 0,
  },
});
