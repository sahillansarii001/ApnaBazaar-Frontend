import { Pressable, StyleSheet, Text, View } from 'react-native';
import { StatusBadge } from '@/components/common/StatusBadge';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { BuildingAnnouncement } from '@/types/domain';

interface AnnouncementCardProps {
  announcement: BuildingAnnouncement;
  onEdit: (announcement: BuildingAnnouncement) => void;
  onDelete: (announcementId: string) => void;
}

export function AnnouncementCard({
  announcement,
  onEdit,
  onDelete,
}: AnnouncementCardProps) {
  const categoryBadgeTone =
    announcement.category === 'Delivery Schedule'
      ? 'primary'
      : announcement.category === 'Maintenance'
        ? 'accent'
        : 'soft';

  return (
    <View style={styles.announcementCard}>
      <View style={styles.cardHeaderRow}>
        <StatusBadge label={announcement.category} tone={categoryBadgeTone} pill />
        <Text style={[typography.bodySm, styles.subtitleText]}>
          {announcement.timestampLabel}
        </Text>
      </View>
      <Text style={[typography.titleMd, styles.titleText]}>{announcement.title}</Text>
      <Text style={[typography.bodyMd, styles.subtitleText]}>{announcement.body}</Text>
      <View style={styles.cardFooterRow}>
        <Text style={[typography.bodySm, styles.subtitleText]}>
          Sent to {announcement.recipientCount} {announcement.recipientCount === 1 ? 'resident' : 'residents'}
        </Text>
        <View style={styles.cardActions}>
          <Pressable onPress={() => onEdit(announcement)}>
            <Text style={[typography.labelMd, styles.primaryText]}>Edit</Text>
          </Pressable>
          <Pressable onPress={() => onDelete(announcement.id)}>
            <Text style={[typography.labelMd, styles.errorText]}>Delete</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  titleText: {
    color: palette.onSurface,
  },
  subtitleText: {
    color: palette.onSurfaceVariant,
  },
  primaryText: {
    color: palette.primary,
  },
  errorText: {
    color: palette.error,
  },
  announcementCard: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    gap: spacing.gutterSm,
    ...cardElevation,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  cardFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.gutterSm,
    borderTopWidth: 1,
    borderTopColor: palette.outlineVariant,
  },
  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterLg,
  },
});
