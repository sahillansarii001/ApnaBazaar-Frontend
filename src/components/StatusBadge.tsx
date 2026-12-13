import { StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { AppIcon } from '@/components/AppIcon';
import { palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';

export type BadgeTone =
  | 'primary'
  | 'soft'
  | 'accent'
  | 'accentSolid'
  | 'error'
  | 'neutral';

interface StatusBadgeProps {
  label: string;
  tone?: BadgeTone;
  icon?: string;
  pill?: boolean;
  style?: ViewStyle;
}

const TONE_MAP: Record<BadgeTone, { bg: string; fg: string }> = {
  primary: { bg: palette.primaryContainer, fg: palette.onPrimaryContainer },
  soft: { bg: palette.primarySoft, fg: palette.primary },
  accent: { bg: palette.accentContainer, fg: palette.onAccentContainer },
  accentSolid: { bg: palette.accent, fg: palette.onAccent },
  error: { bg: palette.errorContainer, fg: palette.onErrorContainer },
  neutral: { bg: palette.surfaceContainer, fg: palette.onSurfaceVariant },
};

export function StatusBadge({
  label,
  tone = 'soft',
  icon,
  pill = false,
  style,
}: StatusBadgeProps) {
  const colors = TONE_MAP[tone];

  return (
    <View
      style={[
        styles.base,
        { backgroundColor: colors.bg, borderRadius: pill ? radii.full : radii.sm },
        style,
      ]}
    >
      {icon ? <AppIcon name={icon} size={13} color={colors.fg} /> : null}
      <Text style={[typography.labelSm, typography.tabular, { color: colors.fg }]}>{label}</Text>
    </View>
  );
}

export function NumericBadge({ value }: { value: number }) {
  if (value <= 0) return null;
  return (
    <View style={styles.numeric}>
      <Text style={[typography.labelSm, typography.tabular, styles.numericText]}>{value}</Text>
    </View>
  );
}

export function NotificationDot() {
  return <View style={styles.dot} />;
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterXs,
    paddingHorizontal: spacing.gutterSm,
    paddingVertical: 3,
    alignSelf: 'flex-start',
  },
  numeric: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 20,
    height: 20,
    paddingHorizontal: 5,
    borderRadius: radii.full,
    backgroundColor: palette.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  numericText: {
    color: palette.onAccent,
  },
  dot: {
    position: 'absolute',
    top: 8,
    right: 9,
    width: 8,
    height: 8,
    borderRadius: radii.full,
    backgroundColor: palette.accent,
  },
});
