import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AppIcon } from '@/components/common/AppIcon';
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
  const controlSize = isCompact ? 22 : 32;
  const iconSize = isCompact ? 13 : 16;

  return (
    <View style={[styles.stepperRow, isCompact && styles.stepperRowCompact]}>
      <Pressable
        onPress={(event) => {
          event.stopPropagation?.();
          onDecrement();
        }}
        disabled={minDisabled}
        accessibilityRole="button"
        accessibilityLabel="Decrease quantity"
        style={[
          styles.stepButton,
          styles.decrementButton,
          { width: controlSize, height: controlSize, opacity: minDisabled ? 0.5 : 1 },
        ]}
      >
        <AppIcon name="remove" size={iconSize} color={palette.primary} />
      </Pressable>
      <Text
        style={[
          isCompact ? typography.labelMd : typography.labelLg,
          typography.tabular,
          styles.valueText,
          isCompact && styles.valueTextCompact,
        ]}
      >
        {valueText}
      </Text>
      <Pressable
        onPress={(event) => {
          event.stopPropagation?.();
          onIncrement();
        }}
        accessibilityRole="button"
        accessibilityLabel="Increase quantity"
        style={[styles.stepButton, styles.incrementButton, { width: controlSize, height: controlSize }]}
      >
        <AppIcon name="add" size={iconSize} color={palette.onPrimary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
    backgroundColor: palette.primarySoft,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.md,
    padding: 4,
  },
  stepperRowCompact: {
    gap: 2,
    padding: 2,
  },
  stepButton: {
    borderRadius: radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  decrementButton: {
    backgroundColor: palette.surface,
  },
  incrementButton: {
    backgroundColor: palette.primary,
  },
  valueText: {
    color: palette.onSurface,
    paddingHorizontal: 4,
    minWidth: 32,
    textAlign: 'center',
  },
  valueTextCompact: {
    minWidth: 16,
    paddingHorizontal: 2,
  },
});
