import { StyleSheet, Text, View } from 'react-native';
import { ActionButton } from '@/components/buttons/ActionButton';
import { SectionHeader } from '@/components/common/SectionHeader';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { VendorOrder, VendorOrderStatus } from '@/types/domain';
import { formatRupees } from '@/utils/formatters';

interface VendorPendingOrderCardProps {
  order: VendorOrder;
  onViewAllOrders: () => void;
  onRejectOrder: (orderId: string) => void;
  onUpdateStatus: (orderId: string, nextStatus: VendorOrderStatus) => void;
}

export function VendorPendingOrderCard({
  order,
  onViewAllOrders,
  onRejectOrder,
  onUpdateStatus,
}: VendorPendingOrderCardProps) {
  return (
    <View style={styles.sectionBlock}>
      <SectionHeader
        title="Recent Orders"
        actionLabel="View all"
        onActionPress={onViewAllOrders}
      />
      <View style={styles.card}>
        <View style={styles.orderHeaderRow}>
          <View>
            <Text style={[typography.monoMd, styles.primaryText]}>{order.orderNumber}</Text>
            <Text style={[typography.labelLg, styles.titleText]}>{order.customerName}</Text>
            <Text style={[typography.bodySm, typography.tabular, styles.subtitleText]}>
              {order.summaryText} • {order.paymentStatus}
            </Text>
          </View>
          <View style={styles.orderAmountColumn}>
            <Text style={[typography.titleMd, typography.tabular, styles.titleText]}>
              {formatRupees(order.amount)}
            </Text>
            <Text style={[typography.labelSm, styles.accentLabel]}>
              {order.status === 'new' ? 'New Order' : order.status}
            </Text>
          </View>
        </View>

        {order.status === 'new' ? (
          <View style={styles.orderActionsRow}>
            <ActionButton
              label="Reject"
              variant="destructive"
              compact
              onPress={() => onRejectOrder(order.id)}
              style={styles.flexActionButton}
            />
            <ActionButton
              label="Accept Order"
              variant="primary"
              compact
              onPress={() => onUpdateStatus(order.id, 'preparing')}
              style={styles.flexActionButton}
            />
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sectionBlock: {
    gap: spacing.gutterSm,
  },
  card: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    gap: spacing.gutterSm,
    ...cardElevation,
  },
  titleText: {
    color: palette.onSurface,
  },
  subtitleText: {
    color: palette.onSurfaceVariant,
  },
  primaryText: {
    color: palette.primary,
  },
  orderHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  orderAmountColumn: {
    alignItems: 'flex-end',
  },
  accentLabel: {
    color: palette.onAccentContainer,
  },
  orderActionsRow: {
    flexDirection: 'row',
    gap: spacing.gutterSm,
    paddingTop: spacing.gutterXs,
  },
  flexActionButton: {
    flex: 1,
  },
});
