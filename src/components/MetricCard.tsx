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
  const content = (
    <View style={[styles.card, style]}>
      <Text style={[typography.labelSm, styles.label]}>{label}</Text>
      <View style={styles.bottomRow}>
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

  if (!onPress) return content;

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.pressable, pressed && styles.pressed]}>
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressable: {
    flex: 1,
  },
  pressed: {
    opacity: 0.9,
  },
  card: {
    flex: 1,
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
    ...cardElevation,
  },
  label: {
    color: palette.onSurfaceVariant,
    textTransform: 'uppercase',
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    gap: 6,
  },
});
