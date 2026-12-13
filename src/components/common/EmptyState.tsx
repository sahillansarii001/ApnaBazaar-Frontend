import { StyleSheet, Text, View } from 'react-native';
import { ActionButton } from '@/components/buttons/ActionButton';
import { AppIcon } from '@/components/common/AppIcon';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';

interface EmptyStateProps {
  icon: string;
  title: string;
  description: string;
  actionLabel?: string;
  onActionPress?: () => void;
}

export function EmptyState({
  icon,
  title,
  description,
  actionLabel,
  onActionPress,
}: EmptyStateProps) {
  return (
    <View style={styles.emptyCard}>
      <AppIcon name={icon} size={32} color={palette.primary} />
      <Text style={[typography.titleMd, styles.titleText]}>{title}</Text>
      <Text style={[typography.bodySm, styles.descriptionText]}>{description}</Text>
      {actionLabel && onActionPress ? (
        <ActionButton
          label={actionLabel}
          onPress={onActionPress}
          compact
          style={styles.actionButton}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  emptyCard: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterXl,
    alignItems: 'center',
    gap: spacing.gutterSm,
    ...cardElevation,
  },
  titleText: {
    color: palette.onSurface,
    textAlign: 'center',
  },
  descriptionText: {
    color: palette.onSurfaceVariant,
    textAlign: 'center',
  },
  actionButton: {
    marginTop: spacing.gutterXs,
  },
});
