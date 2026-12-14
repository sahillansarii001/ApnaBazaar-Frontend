import { ActivityIndicator, Pressable, StyleSheet, Text, type ViewStyle } from 'react-native';
import { AppIcon } from '@/components/common/AppIcon';
import { palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'soft'
  | 'neutral'
  | 'accent'
  | 'destructive'
  | 'danger';

interface ActionButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  icon?: string;
  disabled?: boolean;
  loading?: boolean;
  compact?: boolean;
  style?: ViewStyle;
  accessibilityLabel?: string;
}

const BUTTON_PALETTE_BY_VARIANT: Record<
  ButtonVariant,
  { background: string; text: string; borderColor?: string; pressedBackground: string }
> = {
  primary: {
    background: palette.primary,
    text: palette.onPrimary,
    pressedBackground: palette.freshGreen,
  },
  secondary: {
    background: palette.surface,
    text: palette.primary,
    borderColor: palette.primary,
    pressedBackground: palette.primarySoft,
  },
  soft: {
    background: palette.primarySoft,
    text: palette.primary,
    pressedBackground: palette.primaryContainer,
  },
  neutral: {
    background: palette.surfaceContainer,
    text: palette.onSurface,
    pressedBackground: palette.surfaceContainerHigh,
  },
  accent: {
    background: palette.accent,
    text: palette.onAccent,
    pressedBackground: '#F08E32',
  },
  destructive: {
    background: palette.errorContainer,
    text: palette.onErrorContainer,
    pressedBackground: '#F9C4BE',
  },
  danger: {
    background: palette.error,
    text: palette.onError,
    pressedBackground: '#931313',
  },
};

export function ActionButton({
  label,
  onPress,
  variant = 'primary',
  icon,
  disabled = false,
  loading = false,
  compact = false,
  style,
  accessibilityLabel,
}: ActionButtonProps) {
  const variantColors = BUTTON_PALETTE_BY_VARIANT[variant];
  const isInactive = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={isInactive}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      style={({ pressed }) => [
        styles.buttonBase,
        compact ? styles.compactButton : styles.regularButton,
        {
          backgroundColor: isInactive
            ? palette.surfaceContainerHigh
            : pressed
              ? variantColors.pressedBackground
              : variantColors.background,
          borderColor: variantColors.borderColor ?? 'transparent',
          borderWidth: variantColors.borderColor ? 1 : 0,
          opacity: isInactive ? 0.65 : 1,
          transform: [{ scale: pressed && !isInactive ? 0.985 : 1 }],
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={isInactive ? palette.onSurfaceVariant : variantColors.text}
        />
      ) : icon ? (
        <AppIcon
          name={icon}
          size={compact ? 16 : 18}
          color={isInactive ? palette.onSurfaceVariant : variantColors.text}
        />
      ) : null}
      <Text
        style={[
          compact ? typography.labelMd : typography.labelLg,
          typography.tabular,
          { color: isInactive ? palette.onSurfaceVariant : variantColors.text },
        ]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  buttonBase: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.gutterSm,
    borderRadius: radii.md,
  },
  regularButton: {
    paddingHorizontal: spacing.gutterLg,
    paddingVertical: 11,
  },
  compactButton: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    gap: 6,
  },
});
