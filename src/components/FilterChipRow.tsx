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
  onSelect: (id: string) => void;
  equalWidthGrid?: boolean;
}

export function FilterChipRow({
  options,
  selectedId,
  onSelect,
  equalWidthGrid = false,
}: FilterChipRowProps) {
  if (equalWidthGrid) {
    return (
      <View style={styles.gridRow}>
        {options.map((opt) => {
          const active = opt.id === selectedId;
          return (
            <Pressable
              key={opt.id}
              onPress={() => onSelect(opt.id)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              style={[
                styles.gridChip,
                active ? styles.activeChip : styles.inactiveChip,
              ]}
            >
              <Text
                style={[
                  typography.labelSm,
                  typography.tabular,
                  { color: active ? palette.onPrimary : palette.onSurfaceVariant },
                ]}
                numberOfLines={1}
              >
                {opt.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    );
  }

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}
    >
      {options.map((opt) => {
        const active = opt.id === selectedId;
        return (
          <Pressable
            key={opt.id}
            onPress={() => onSelect(opt.id)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
            style={[
              styles.pillChip,
              active ? styles.activeChip : styles.inactiveChip,
            ]}
          >
            <Text
              style={[
                typography.labelMd,
                typography.tabular,
                { color: active ? palette.onPrimary : palette.onSurfaceVariant },
              ]}
            >
              {opt.label}
            </Text>
          </Pressable>
        );
      })}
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
