import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';

export interface FilterChipOption {
  id: string;
  label: string;
}

interface FilterChipRowProps {
  options: FilterChipOption[];
  selectedId: string;
  onSelect: (optionId: string) => void;
  equalWidthGrid?: boolean;
}

export function FilterChipRow({
  options,
  selectedId,
  onSelect,
  equalWidthGrid = false,
}: FilterChipRowProps) {
  const renderChip = (option: FilterChipOption) => {
    const isSelected = option.id === selectedId;
    return (
      <Pressable
        key={option.id}
        onPress={() => onSelect(option.id)}
        accessibilityRole="tab"
        accessibilityState={{ selected: isSelected }}
        style={[
          equalWidthGrid ? styles.gridChip : styles.pillChip,
          isSelected ? styles.activeChip : styles.inactiveChip,
        ]}
      >
        <Text
          style={[
            equalWidthGrid ? typography.labelSm : typography.labelMd,
            typography.tabular,
            { color: isSelected ? palette.onPrimary : palette.onSurfaceVariant },
          ]}
          numberOfLines={equalWidthGrid ? 1 : undefined}
        >
          {option.label}
        </Text>
      </Pressable>
    );
  };

  if (equalWidthGrid) {
    return <View style={styles.gridRow}>{options.map(renderChip)}</View>;
  }

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}
    >
      {options.map(renderChip)}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
    paddingBottom: 2,
  },
  gridRow: {
    flexDirection: 'row',
    gap: spacing.gutterXs,
  },
  gridChip: {
    flex: 1,
    paddingVertical: 6,
    paddingHorizontal: 4,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillChip: {
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: 6,
    borderRadius: radii.full,
  },
  activeChip: {
    backgroundColor: palette.primary,
  },
  inactiveChip: {
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
  },
});
