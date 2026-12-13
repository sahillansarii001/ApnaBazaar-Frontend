import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppIcon } from '@/components/AppIcon';
import { BarChartCard } from '@/components/BarChartCard';
import { MetricCard } from '@/components/MetricCard';
import { StatusBadge } from '@/components/StatusBadge';
import { useDeliveryStore } from '@/store/deliveryStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import { formatRupees } from '@/utils/formatters';

export function DeliveryEarningsScreen() {
  const insets = useSafeAreaInsets();
  const availableBalance = useDeliveryStore((state) => state.availableBalance);
  const todayEarnings = useDeliveryStore((state) => state.todayEarnings);
  const weeklyTrend = useDeliveryStore((state) => state.weeklyTrend);
  const payouts = useDeliveryStore((state) => state.payouts);
  const withdrawPayout = useDeliveryStore((state) => state.withdrawPayout);

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 10) }]}>
        <View>
          <Text style={[typography.titleLg, styles.title]}>Partner Earnings</Text>
          <Text style={[typography.bodySm, styles.subtitle]}>Vikram Singh • Dec 2026</Text>
        </View>
        <StatusBadge label="KYC Verified" tone="soft" pill />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Available Balance Hero Card */}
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

        {/* 2x2 Earnings Grid */}
        <View style={styles.grid}>
          <View style={styles.gridRow}>
            <MetricCard
              label="TODAY'S EARNINGS"
              value={formatRupees(todayEarnings)}
              valueColor={palette.primary}
            />
            <MetricCard label="WEEKLY EARNINGS" value="₹4,820" />
          </View>
          <View style={styles.gridRow}>
            <MetricCard label="MONTHLY EARNINGS" value="₹19,450" />
            <MetricCard label="COMPLETED TRIPS" value="318" />
          </View>
        </View>

        {/* Weekly Earnings Chart */}
        <BarChartCard
          title="Weekly Trend"
          subtitle="Pending settlement: ₹190"
          rightSlot={<StatusBadge label="+12% vs last wk" tone="accent" pill />}
          bars={weeklyTrend.map((item) => ({
            label: item.day,
            heightPercent: item.heightPercent,
            color: item.color,
          }))}
        />

        {/* Delivery-Wise Earnings & Payout History */}
        <View style={styles.card}>
          <Text style={[typography.titleMd, styles.title]}>
            Recent Deliveries &amp; Payouts
          </Text>
          {payouts.map((entry, idx) => (
            <View
              key={entry.id}
              style={[styles.txRow, idx > 0 && styles.txDivider]}
            >
              <View style={styles.txMeta}>
                <Text style={[typography.labelMd, styles.title]} numberOfLines={1}>
                  {entry.title}
                </Text>
                <Text style={[typography.bodySm, styles.subtitle]}>{entry.subtitle}</Text>
              </View>
              <Text
                style={[
                  typography.labelMd,
                  typography.tabular,
                  { color: entry.amount >= 0 ? palette.primary : palette.onSurface },
                ]}
              >
                {entry.amount >= 0
                  ? `+${formatRupees(entry.amount)}`
                  : formatRupees(entry.amount)}
              </Text>
            </View>
          ))}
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
