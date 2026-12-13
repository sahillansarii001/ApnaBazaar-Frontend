import { StyleSheet, Text, View } from 'react-native';
import { BottomSheetModal } from '@/components/modals/BottomSheetModal';
import { palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';

interface CustomerNotificationsSheetProps {
  visible: boolean;
  onClose: () => void;
}

export function CustomerNotificationsSheet({
  visible,
  onClose,
}: CustomerNotificationsSheetProps) {
  return (
    <BottomSheetModal
      visible={visible}
      title="Notifications"
      subtitle="Live updates from your neighbourhood"
      onClose={onClose}
    >
      <View style={styles.noticeRow}>
        <Text style={[typography.labelMd, styles.onSurfaceText]}>
          Rice Group Deal reached 65 kg!
        </Text>
        <Text style={[typography.bodySm, styles.mutedText]}>
          35 kg more needed to unlock ₹48/kg tier before deadline.
        </Text>
      </View>
      <View style={styles.noticeRow}>
        <Text style={[typography.labelMd, styles.onSurfaceText]}>
          Order #AB-8492 Out for Delivery
        </Text>
        <Text style={[typography.bodySm, styles.mutedText]}>
          Vikram Singh has picked up your Sharma Grocery order.
        </Text>
      </View>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  onSurfaceText: {
    color: palette.onSurface,
  },
  mutedText: {
    color: palette.onSurfaceVariant,
  },
  noticeRow: {
    backgroundColor: palette.surfaceContainerLow,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.md,
    padding: spacing.gutterMd,
    gap: 4,
  },
});
