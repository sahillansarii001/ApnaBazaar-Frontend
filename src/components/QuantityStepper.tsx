import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AppIcon } from '@/components/AppIcon';
import { palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';

interface QuantityStepperProps {
  valueText: string;
  onDecrement: () => void;
  onIncrement: () => void;
  size?: 'compact' | 'standard';
  minDisabled?: boolean;
}

export function QuantityStepper({
  valueText,
  onDecrement,
  onIncrement,
  size = 'standard',
  minDisabled = false,
}: QuantityStepperProps) {
  const isCompact = size === 'compact';
  const btnSize = isCompact ? 24 : 32;
  const iconSize = isCompact ? 14 : 16;

  return (
    <View style={[styles.container, isCompact && styles.containerCompact]}>
      <Pressable
        onPress={onDecrement}
        disabled={minDisabled}
        accessibilityRole="button"
        accessibilityLabel="Decrease quantity"
        style={[
          styles.btn,
          styles.minusBtn,
          { width: btnSize, height: btnSize, opacity: minDisabled ? 0.5 : 1 },
        ]}
      >
        <AppIcon name="remove" size={iconSize} color={palette.primary} />
      </Pressable>
      <Text
        style={[
          isCompact ? typography.labelMd : typography.labelLg,
          typography.tabular,
          styles.value,
          isCompact && styles.valueCompact,
        ]}
      >
        {valueText}
      </Text>
      <Pressable
        onPress={onIncrement}
        accessibilityRole="button"
        accessibilityLabel="Increase quantity"
        style={[styles.btn, styles.plusBtn, { width: btnSize, height: btnSize }]}
      >
        <AppIcon name="add" size={iconSize} color={palette.onPrimary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
    backgroundColor: palette.primarySoft,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.md,
    padding: 4,
  },
  containerCompact: {
    gap: 4,
    padding: 2,
  },
  btn: {
    borderRadius: radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  minusBtn: {
    backgroundColor: palette.surface,
  },
  plusBtn: {
    backgroundColor: palette.primary,
  },
  value: {
    color: palette.onSurface,
    paddingHorizontal: 4,
    minWidth: 32,
    textAlign: 'center',
  },
  valueCompact: {
    minWidth: 18,
    paddingHorizontal: 3,
  },
});
