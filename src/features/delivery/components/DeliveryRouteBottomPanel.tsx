import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ActionButton } from '@/components/buttons/ActionButton';
import { AppIcon } from '@/components/common/AppIcon';
import { StatusBadge } from '@/components/common/StatusBadge';
import { palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { DeliveryAssignment } from '@/types/domain';
import { formatRupees } from '@/utils/formatters';

interface DeliveryRouteBottomPanelProps {
  assignment: DeliveryAssignment;
  onCallCustomer: () => void;
  onOpenOrderInfo: () => void;
  onMarkArrived: () => void;
}

export function DeliveryRouteBottomPanel({
  assignment,
  onCallCustomer,
  onOpenOrderInfo,
  onMarkArrived,
}: DeliveryRouteBottomPanelProps) {
  const insets = useSafeAreaInsets();
  const isOutForDelivery =
    assignment.tagLabel.includes('Out for Delivery') ||
    assignment.tagLabel.includes('Customer Drop') ||
    (assignment.packages.length > 0 && assignment.packages.every((pkg) => pkg.verified));

  return (
    <View
      style={[
        styles.bottomPanel,
        { paddingBottom: Math.max(insets.bottom, 18) },
      ]}
    >
      <View style={styles.dragHandle} />

      <View style={styles.panelHeaderRow}>
        <View style={styles.panelTitleColumn}>
          <Text style={[typography.labelSm, styles.primaryText]}>
            {isOutForDelivery ? 'STEP 2 OF 2 • CUSTOMER DROP' : 'STEP 1 OF 2 • SHOP PICKUP'}
          </Text>
          <Text style={[typography.titleLg, styles.onSurfaceText]}>
            {isOutForDelivery ? assignment.dropCustomerName : assignment.pickupShopName}
          </Text>
          <Text style={[typography.bodySm, styles.mutedText]}>
            {isOutForDelivery ? assignment.dropTitle : assignment.pickupAddressLine}
          </Text>
        </View>
        <View style={styles.panelRightColumn}>
          <StatusBadge label={`${assignment.packages.length} pkgs`} tone="neutral" pill />
          <Text style={[typography.labelMd, typography.tabular, styles.primaryText]}>
            Earn {formatRupees(assignment.payoutAmount)}
          </Text>
        </View>
      </View>

      <View style={styles.nextStopBox}>
        <View style={styles.nextStopLeft}>
          <AppIcon name="flag" size={18} color={palette.onSurfaceVariant} />
          <Text style={[typography.bodySm, styles.mutedText]} numberOfLines={1}>
            {isOutForDelivery
              ? `Drop: ${assignment.dropTitle}`
              : `Next: ${assignment.dropCustomerName} • ${assignment.dropTitle}`}
          </Text>
        </View>
        <Text style={[typography.labelSm, styles.onSurfaceText]}>
          {assignment.paymentLabel}
        </Text>
      </View>

      <View style={styles.quickActionsRow}>
        <ActionButton
          label="Contact"
          icon="call"
          variant="neutral"
          compact
          onPress={onCallCustomer}
          style={styles.flexActionButton}
        />
        <ActionButton
          label="Order Info"
          icon="receipt_long"
          variant="neutral"
          compact
          onPress={onOpenOrderInfo}
          style={styles.flexActionButton}
        />
        <ActionButton
          label="Arrived"
          icon="qr_code_scanner"
          compact
          onPress={onMarkArrived}
          style={styles.flexActionButton}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  primaryText: {
    color: palette.primary,
  },
  mutedText: {
    color: palette.onSurfaceVariant,
  },
  onSurfaceText: {
    color: palette.onSurface,
  },
  bottomPanel: {
    backgroundColor: palette.surface,
    borderTopWidth: 1,
    borderTopColor: palette.outlineVariant,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    paddingHorizontal: spacing.pageMargin,
    paddingTop: 12,
    gap: spacing.gutterMd,
  },
  dragHandle: {
    width: 40,
    height: 4,
    borderRadius: radii.full,
    backgroundColor: palette.outlineVariant,
    alignSelf: 'center',
  },
  panelHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  panelTitleColumn: {
    flex: 1,
    gap: 2,
  },
  panelRightColumn: {
    alignItems: 'flex-end',
    gap: 4,
  },
  nextStopBox: {
    backgroundColor: palette.surfaceContainerLow,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.md,
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  nextStopLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
    flex: 1,
    minWidth: 0,
  },
  quickActionsRow: {
    flexDirection: 'row',
    gap: spacing.gutterSm,
  },
  flexActionButton: {
    flex: 1,
  },
});
