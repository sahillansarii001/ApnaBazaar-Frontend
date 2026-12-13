import { StyleSheet, Text, View } from 'react-native';
import { AppIcon } from '@/components/AppIcon';
import { ActionButton } from '@/components/ActionButton';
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
    <View style={styles.card}>
      <AppIcon name={icon} size={32} color={palette.primary} />
      <Text style={[typography.titleMd, styles.title]}>{title}</Text>
      <Text style={[typography.bodySm, styles.description]}>{description}</Text>
      {actionLabel && onActionPress ? (
        <ActionButton
          label={actionLabel}
          onPress={onActionPress}
          compact
          style={styles.actionBtn}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterXl,
    alignItems: 'center',
    gap: spacing.gutterSm,
    ...cardElevation,
  },
  title: {
    color: palette.onSurface,
    textAlign: 'center',
  },
  description: {
    color: palette.onSurfaceVariant,
    textAlign: 'center',
  },
  actionBtn: {
    marginTop: spacing.gutterXs,
  },
});
