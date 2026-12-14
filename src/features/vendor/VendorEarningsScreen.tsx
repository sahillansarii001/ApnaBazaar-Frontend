import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { AppIcon } from '@/components/common/AppIcon';
import { MetricCard } from '@/components/cards/MetricCard';
import { ContextualHeader } from '@/components/navigation/ContextualHeader';
import { StatusBadge } from '@/components/common/StatusBadge';
import { useSessionStore } from '@/store/sessionStore';
import { useVendorStore } from '@/store/vendorStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import { formatRupees } from '@/utils/formatters';

export function VendorEarningsScreen() {
  const router = useRouter();
  const signOut = useSessionStore((state) => state.signOut);
  const availableBalance = useVendorStore((state) => state.availableBalance);
  const pendingSettlement = useVendorStore((state) => state.pendingSettlement);
  const totalRevenue = useVendorStore((state) => state.totalRevenue);
  const transactions = useVendorStore((state) => state.transactions);
  const withdrawBalance = useVendorStore((state) => state.withdrawBalance);

  return (
    <View style={styles.screen}>
      <ContextualHeader
        title="Earnings & Payouts"
        subtitle="Sharma Grocery • Dec 2026"
        onBack={() => router.replace('/(vendor)')}
        rightSlot={<StatusBadge label="Verified" tone="soft" pill />}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroCard}>
          <View style={styles.heroTopRow}>
            <Text style={[typography.labelMd, styles.heroSubtitle]}>Available Balance</Text>
            <AppIcon
              name="account_balance_wallet"
              size={22}
              color={palette.primaryContainer}
            />
          </View>
          <Text style={[typography.displayLgMobile, typography.tabular, styles.heroAmount]}>
            {formatRupees(availableBalance)}
          </Text>
          <View style={styles.heroFooter}>
            <Text style={[typography.bodySm, styles.heroSubtitle]}>
              Next auto-payout: Tomorrow, 9 AM
            </Text>
            <Pressable
              onPress={withdrawBalance}
              disabled={availableBalance <= 0}
              style={[
                styles.withdrawBtn,
                availableBalance <= 0 && { opacity: 0.6 },
              ]}
            >
              <Text style={[typography.labelMd, styles.primaryText]}>
                {availableBalance > 0 ? 'Withdraw' : 'Requested'}
              </Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.grid}>
          <View style={styles.gridRow}>
            <MetricCard label="TOTAL REVENUE" value={formatRupees(totalRevenue)} />
            <MetricCard
              label="PENDING SETTLEMENT"
              value={formatRupees(pendingSettlement)}
              valueColor={palette.primary}
            />
          </View>
          <View style={styles.gridRow}>
            <MetricCard
              label="PLATFORM FEE (4%)"
              value={formatRupees(Math.round(totalRevenue * 0.04))}
            />
            <MetricCard label="REFUNDS" value="₹840" valueColor={palette.error} />
          </View>
        </View>

        <View style={styles.card}>
          <Text style={[typography.titleMd, styles.title]}>Recent Transactions</Text>
          {transactions.map((transactionEntry, entryIndex) => (
            <View
              key={transactionEntry.id}
              style={[styles.txRow, entryIndex > 0 && styles.txDivider]}
            >
              <View style={styles.txMeta}>
                <Text style={[typography.labelMd, styles.title]}>{transactionEntry.title}</Text>
                <Text style={[typography.bodySm, styles.subtitle]}>
                  {transactionEntry.subtitle}
                </Text>
              </View>
              <Text
                style={[
                  typography.labelLg,
                  typography.tabular,
                  { color: transactionEntry.amount >= 0 ? palette.primary : palette.onSurface },
                ]}
              >
                {transactionEntry.amount >= 0
                  ? `+${formatRupees(transactionEntry.amount)}`
                  : formatRupees(transactionEntry.amount)}
              </Text>
            </View>
          ))}
        </View>

        <Pressable
          onPress={() => {
            signOut();
            router.replace('/(auth)/role-portal');
          }}
          style={styles.logoutCard}
        >
          <Text style={[typography.labelLg, styles.errorText]}>
            Switch App Role / Logout
          </Text>
          <AppIcon name="logout" size={20} color={palette.error} />
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.background,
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
  heroSubtitle: {
    color: palette.primaryContainer,
  },
  heroAmount: {
    color: palette.onPrimary,
  },
  heroFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.gutterSm,
    borderTopWidth: 1,
    borderTopColor: palette.freshGreen,
  },
  withdrawBtn: {
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: 7,
    borderRadius: radii.md,
    backgroundColor: palette.surface,
  },
  primaryText: {
    color: palette.primary,
  },
  grid: {
    gap: spacing.gutterSm,
  },
  gridRow: {
    flexDirection: 'row',
    gap: spacing.gutterSm,
  },
  card: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    gap: spacing.gutterSm,
    ...cardElevation,
  },
  title: {
    color: palette.onSurface,
  },
  subtitle: {
    color: palette.onSurfaceVariant,
  },
  txRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.gutterSm,
    gap: spacing.gutterSm,
  },
  txDivider: {
    borderTopWidth: 1,
    borderTopColor: palette.outlineVariant,
  },
  txMeta: {
    flex: 1,
  },
  logoutCard: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    ...cardElevation,
  },
  errorText: {
    color: palette.error,
  },
});
