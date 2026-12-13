import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';

interface MetricCardProps {
  label: string;
  value: string;
  valueColor?: string;
  trailingSlot?: ReactNode;
  subtitle?: string;
  subtitleColor?: string;
  onPress?: () => void;
  style?: ViewStyle;
}

export function MetricCard({
  label,
  value,
  valueColor = palette.onSurface,
  trailingSlot,
  subtitle,
  subtitleColor = palette.onSurfaceVariant,
  onPress,
  style,
}: MetricCardProps) {
  const cardBody = (
    <View style={[styles.metricCard, style]}>
      <Text style={[typography.labelSm, styles.metricLabel]}>{label}</Text>
      <View style={styles.metricValueRow}>
        <Text style={[typography.headlineMd, typography.tabular, { color: valueColor }]}>
          {value}
        </Text>
        {trailingSlot ??
          (subtitle ? (
            <Text style={[typography.labelSm, typography.tabular, { color: subtitleColor }]}>
              {subtitle}
            </Text>
          ) : null)}
      </View>
    </View>
  );

  if (!onPress) return cardBody;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.pressableContainer, pressed && styles.pressedContainer]}
    >
      {cardBody}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressableContainer: {
    flex: 1,
  },
  pressedContainer: {
    opacity: 0.9,
  },
  metricCard: {
    flex: 1,
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
    ...cardElevation,
  },
  metricLabel: {
    color: palette.onSurfaceVariant,
    textTransform: 'uppercase',
  },
  metricValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: 6,
  },
});
