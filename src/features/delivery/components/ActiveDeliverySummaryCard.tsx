import { StyleSheet, Text, View } from 'react-native';
import { ActionButton } from '@/components/buttons/ActionButton';
import { SectionHeader } from '@/components/common/SectionHeader';
import { StatusBadge } from '@/components/common/StatusBadge';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { DeliveryAssignment } from '@/types/domain';
import { formatRupees } from '@/utils/formatters';

interface ActiveDeliverySummaryCardProps {
  assignment: DeliveryAssignment;
  onOpenMap: () => void;
  onScanPickup: () => void;
}

export function ActiveDeliverySummaryCard({
  assignment,
  onOpenMap,
  onScanPickup,
}: ActiveDeliverySummaryCardProps) {
  return (
    <View style={styles.sectionBlock}>
      <SectionHeader
        title="Active Delivery"
        actionLabel="Open Map"
        onActionPress={onOpenMap}
      />
      <View style={styles.card}>
        <View style={styles.assignmentTopRow}>
          <View style={styles.assignmentDetails}>
            <View style={styles.tagRow}>
              <Text style={[typography.monoMd, styles.primaryText]}>
                {assignment.orderNumber}
              </Text>
              <StatusBadge label={assignment.tagLabel} tone="primary" pill />
            </View>
            <Text style={[typography.titleMd, styles.titleText]}>
              {assignment.pickupShopName}
            </Text>
            <Text style={[typography.bodySm, styles.subtitleText]} numberOfLines={2}>
              Drop: {assignment.dropCustomerName} • {assignment.dropTitle}
            </Text>
          </View>
          <View style={styles.assignmentRightColumn}>
            <Text style={[typography.titleMd, typography.tabular, styles.primaryText]}>
              {formatRupees(assignment.payoutAmount)}
            </Text>
            <Text style={[typography.bodySm, typography.tabular, styles.subtitleText]}>
              {assignment.packageSummary}
            </Text>
          </View>
        </View>

        <View style={styles.actionsRow}>
          <ActionButton
            label="Navigate"
            icon="navigation"
            compact
            onPress={onOpenMap}
            style={styles.flexActionButton}
          />
          <ActionButton
            label="Scan Pickup"
            icon="qr_code_scanner"
            variant="neutral"
            compact
            onPress={onScanPickup}
            style={styles.flexActionButton}
          />
        </View>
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
    gap: spacing.gutterMd,
    ...cardElevation,
  },
  assignmentTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  assignmentDetails: {
    flex: 1,
    gap: 4,
  },
  tagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
  },
  assignmentRightColumn: {
    alignItems: 'flex-end',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: spacing.gutterSm,
  },
  flexActionButton: {
    flex: 1,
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
});
