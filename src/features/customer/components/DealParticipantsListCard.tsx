import { StyleSheet, Text, View } from 'react-native';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { GroupDeal } from '@/types/domain';

interface DealParticipantsListCardProps {
  deal: GroupDeal;
}

export function DealParticipantsListCard({ deal }: DealParticipantsListCardProps) {
  return (
    <View style={styles.participantsCard}>
      <View style={styles.participantsHeader}>
        <Text style={[typography.titleMd, styles.onSurfaceText]}>
          Participants ({deal.participantsCount})
        </Text>
        <Text style={[typography.labelMd, typography.tabular, styles.primaryText]}>
          Total: {deal.currentQuantity} {deal.unitLabel}
        </Text>
      </View>

      <View>
        {deal.participants.map((participant, participantIndex) => (
          <View
            key={participant.id}
            style={[
              styles.participantRow,
              participantIndex > 0 && styles.participantDivider,
            ]}
          >
            <View style={styles.participantIdentityRow}>
              <View
                style={[
                  styles.participantAvatar,
                  participant.isCurrentUser && styles.participantAvatarHighlighted,
                ]}
              >
                <Text
                  style={[
                    typography.labelMd,
                    { color: participant.isCurrentUser ? palette.primary : palette.onSurface },
                  ]}
                >
                  {participant.initials}
                </Text>
              </View>
              <View style={styles.participantTextCol}>
                <Text style={[typography.labelMd, styles.onSurfaceText]} numberOfLines={1}>
                  {participant.name}
                </Text>
                <Text style={[typography.bodySm, styles.mutedText]} numberOfLines={1}>
                  {participant.flatLabel}
                </Text>
              </View>
            </View>
            <Text
              style={[
                typography.labelLg,
                typography.tabular,
                styles.participantQty,
                {
                  color:
                    participant.isCreator || participant.isCurrentUser
                      ? palette.primary
                      : palette.onSurface,
                },
              ]}
            >
              {participant.isCurrentUser ? '+' : ''}
              {participant.quantity} {participant.unit}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  participantsCard: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    gap: spacing.gutterMd,
    ...cardElevation,
  },
  participantsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  participantRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
    paddingVertical: spacing.gutterSm,
  },
  participantDivider: {
    borderTopWidth: 1,
    borderTopColor: palette.outlineVariant,
  },
  participantIdentityRow: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
  },
  participantTextCol: {
    flex: 1,
    minWidth: 0,
  },
  participantQty: {
    flexShrink: 0,
  },
  participantAvatar: {
    width: 32,
    height: 32,
    borderRadius: radii.full,
    backgroundColor: palette.surfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  participantAvatarHighlighted: {
    backgroundColor: palette.primarySoft,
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
