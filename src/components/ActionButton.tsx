import { Pressable, StyleSheet, Text, type ViewStyle } from 'react-native';
import { AppIcon } from '@/components/AppIcon';
import { palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'soft'
  | 'neutral'
  | 'accent'
  | 'destructive';

interface ActionButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  icon?: string;
  disabled?: boolean;
  compact?: boolean;
  style?: ViewStyle;
  accessibilityLabel?: string;
}

const VARIANT_STYLES: Record<
  ButtonVariant,
  { bg: string; text: string; borderColor?: string; pressedBg: string }
> = {
  primary: {
    bg: palette.primary,
    text: palette.onPrimary,
    pressedBg: palette.freshGreen,
  },
  secondary: {
    bg: palette.surface,
    text: palette.primary,
    borderColor: palette.primary,
    pressedBg: palette.primarySoft,
  },
  soft: {
    bg: palette.primarySoft,
    text: palette.primary,
    pressedBg: palette.primaryContainer,
  },
  neutral: {
    bg: palette.surfaceContainer,
    text: palette.onSurface,
    pressedBg: palette.surfaceContainerHigh,
  },
  accent: {
    bg: palette.accent,
    text: palette.onAccent,
    pressedBg: '#F08E32',
  },
  destructive: {
    bg: palette.errorContainer,
    text: palette.onErrorContainer,
    pressedBg: '#F9C4BE',
  },
};

export function ActionButton({
  label,
  onPress,
  variant = 'primary',
  icon,
  disabled = false,
  compact = false,
  style,
  accessibilityLabel,
}: ActionButtonProps) {
  const paletteForVariant = VARIANT_STYLES[variant];

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      style={({ pressed }) => [
        styles.base,
        compact ? styles.compact : styles.regular,
        {
          backgroundColor: disabled
            ? palette.surfaceContainerHigh
            : pressed
              ? paletteForVariant.pressedBg
              : paletteForVariant.bg,
          borderColor: paletteForVariant.borderColor ?? 'transparent',
          borderWidth: paletteForVariant.borderColor ? 1 : 0,
          opacity: disabled ? 0.65 : 1,
          transform: [{ scale: pressed && !disabled ? 0.985 : 1 }],
        },
        style,
      ]}
    >
      {icon ? (
        <AppIcon
          name={icon}
          size={compact ? 16 : 18}
          color={disabled ? palette.onSurfaceVariant : paletteForVariant.text}
        />
      ) : null}
      <Text
        style={[
          compact ? typography.labelMd : typography.labelLg,
          typography.tabular,
          { color: disabled ? palette.onSurfaceVariant : paletteForVariant.text },
        ]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.gutterSm,
    borderRadius: radii.md,
  },
  regular: {
    paddingHorizontal: spacing.gutterLg,
    paddingVertical: 11,
  },
  compact: {
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: 7,
  },
});
