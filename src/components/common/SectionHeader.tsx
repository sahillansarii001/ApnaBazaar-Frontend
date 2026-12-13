import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { palette, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';

interface SectionHeaderProps {
  title: string;
  trailingBadge?: ReactNode;
  actionLabel?: string;
  onActionPress?: () => void;
  subtitle?: string;
}

export function SectionHeader({
  title,
  trailingBadge,
  actionLabel,
  onActionPress,
  subtitle,
}: SectionHeaderProps) {
  return (
    <View style={styles.headerRow}>
      <View style={styles.titleCluster}>
        <Text style={[typography.titleMd, styles.titleText]}>{title}</Text>
        {trailingBadge}
      </View>

      {actionLabel && onActionPress ? (
        <Pressable onPress={onActionPress}>
          <Text style={[typography.labelMd, styles.actionText]}>{actionLabel}</Text>
        </Pressable>
      ) : subtitle ? (
        <Text style={[typography.bodySm, styles.subtitleText]}>{subtitle}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  titleCluster: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
    flex: 1,
    minWidth: 0,
  },
  titleText: {
    color: palette.onSurface,
  },
  actionText: {
    color: palette.primary,
  },
  subtitleText: {
    color: palette.onSurfaceVariant,
  },
});
