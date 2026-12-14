import { StyleSheet, Text, View } from 'react-native';
import { AppIcon } from '@/components/common/AppIcon';
import { BottomSheetModal } from '@/components/modals/BottomSheetModal';
import { useCustomerStore } from '@/store/customerStore';
import { palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';

interface CustomerNotificationsSheetProps {
  visible: boolean;
  onClose: () => void;
}

const FALLBACK_NOTICES = [
  {
    id: 'fallback-1',
    title: 'Rice Group Deal reached 65 kg!',
    body: '35 kg more needed to unlock ₹48/kg tier before deadline.',
  },
  {
    id: 'fallback-2',
    title: 'Order #AB-8492 Out for Delivery',
    body: 'Vikram Singh has picked up your Sharma Grocery order.',
  },
];

export function CustomerNotificationsSheet({
  visible,
  onClose,
}: CustomerNotificationsSheetProps) {
  const notifications = useCustomerStore((state) => state.notifications);
  const displayedNotices = notifications.length > 0 ? notifications : FALLBACK_NOTICES;

  return (
    <BottomSheetModal
      visible={visible}
      title="Notifications"
      subtitle="Live updates from your neighbourhood"
      onClose={onClose}
    >
      {displayedNotices.map((notice) => (
        <View key={notice.id} style={styles.noticeRow}>
          <View style={styles.noticeIconBox}>
            <AppIcon name="notifications" size={18} color={palette.primary} />
          </View>
          <View style={styles.noticeTextCol}>
            <Text style={[typography.labelMd, styles.onSurfaceText]}>{notice.title}</Text>
            <Text style={[typography.bodySm, styles.mutedText]}>{notice.body}</Text>
          </View>
        </View>
      ))}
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
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.gutterSm,
  },
  noticeIconBox: {
    width: 34,
    height: 34,
    borderRadius: radii.md,
    backgroundColor: palette.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noticeTextCol: {
    flex: 1,
    gap: 2,
  },
});
