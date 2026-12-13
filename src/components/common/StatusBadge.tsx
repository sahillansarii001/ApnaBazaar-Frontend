import { StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { AppIcon } from '@/components/common/AppIcon';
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

const BADGE_COLORS_BY_TONE: Record<BadgeTone, { background: string; foreground: string }> = {
  primary: { background: palette.primaryContainer, foreground: palette.onPrimaryContainer },
  soft: { background: palette.primarySoft, foreground: palette.primary },
  accent: { background: palette.accentContainer, foreground: palette.onAccentContainer },
  accentSolid: { background: palette.accent, foreground: palette.onAccent },
  error: { background: palette.errorContainer, foreground: palette.onErrorContainer },
  neutral: { background: palette.surfaceContainer, foreground: palette.onSurfaceVariant },
};

export function StatusBadge({
  label,
  tone = 'soft',
  icon,
  pill = false,
  style,
}: StatusBadgeProps) {
  const toneColors = BADGE_COLORS_BY_TONE[tone];

  return (
    <View
      style={[
        styles.badgeContainer,
        {
          backgroundColor: toneColors.background,
          borderRadius: pill ? radii.full : radii.sm,
        },
        style,
      ]}
    >
      {icon ? <AppIcon name={icon} size={13} color={toneColors.foreground} /> : null}
      <Text style={[typography.labelSm, typography.tabular, { color: toneColors.foreground }]}>
        {label}
      </Text>
    </View>
  );
}

export function NumericBadge({ value }: { value: number }) {
  if (value <= 0) return null;
  return (
    <View style={styles.numericCounter}>
      <Text style={[typography.labelSm, typography.tabular, styles.numericCounterText]}>
        {value}
      </Text>
    </View>
  );
}

export function NotificationDot() {
  return <View style={styles.notificationDot} />;
}

const styles = StyleSheet.create({
  badgeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterXs,
    paddingHorizontal: spacing.gutterSm,
    paddingVertical: 3,
    alignSelf: 'flex-start',
  },
  numericCounter: {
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
  numericCounterText: {
    color: palette.onAccent,
  },
  notificationDot: {
    position: 'absolute',
    top: 8,
    right: 9,
    width: 8,
    height: 8,
    borderRadius: radii.full,
    backgroundColor: palette.accent,
  },
});
