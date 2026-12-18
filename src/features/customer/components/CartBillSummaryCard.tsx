import { StyleSheet, Text, View } from 'react-native';
import type { CartBillSummary } from '@/features/customer/utils/cartPricing';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import { formatRupees } from '@/utils/formatters';

export function CartBillSummaryCard({ summary }: { summary: CartBillSummary }) {
  return (
    <View style={styles.billCard}>
      <Text style={[typography.titleMd, styles.onSurfaceText]}>Bill Summary</Text>
      <View style={styles.billRow}>
        <Text style={[typography.bodyMd, styles.mutedText]}>
          Overall Subtotal ({summary.shopCount} {summary.shopCount === 1 ? 'shop' : 'shops'})
        </Text>
        <Text style={[typography.bodyMd, typography.tabular, styles.onSurfaceText]}>
          {formatRupees(summary.regularSubtotal)}
        </Text>
      </View>
      <View style={styles.billRow}>
        <Text style={[typography.bodyMd, styles.primaryText]}>Group Discount Savings</Text>
        <Text style={[typography.labelLg, typography.tabular, styles.primaryText]}>
          {summary.groupSavings > 0 ? `−${formatRupees(summary.groupSavings)}` : '₹0'}
        </Text>
      </View>
      <View style={styles.billRow}>
        <Text style={[typography.bodyMd, styles.mutedText]}>Building Delivery Fee</Text>
        <Text style={[typography.bodyMd, typography.tabular, styles.onSurfaceText]}>
          {formatRupees(summary.deliveryFee)}
        </Text>
      </View>
      <View style={styles.billTotalRow}>
        <Text style={[typography.titleMd, styles.onSurfaceText]}>Final Total</Text>
        <Text style={[typography.titleLg, typography.tabular, styles.onSurfaceText]}>
          {formatRupees(summary.finalTotal)}
        </Text>
      </View>
      <Text style={[typography.bodySm, styles.mutedText]}>
        Each shop fulfils its own portion in separate sealed packages. You receive one combined checkout &amp; individual shop invoices.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  billCard: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    gap: spacing.gutterSm,
    ...cardElevation,
  },
  billRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  billTotalRow: {
    paddingTop: spacing.gutterSm,
    borderTopWidth: 1,
    borderTopColor: palette.outlineVariant,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  onSurfaceText: {
    color: palette.onSurface,
  },
  mutedText: {
    color: palette.onSurfaceVariant,
  },
  primaryText: {
    color: palette.primary,
  },
});
