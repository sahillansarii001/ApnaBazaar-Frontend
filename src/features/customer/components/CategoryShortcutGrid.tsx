import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AppIcon } from '@/components/common/AppIcon';
import { SectionHeader } from '@/components/common/SectionHeader';
import { palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { ProductCategory } from '@/types/domain';

interface CategoryShortcutGridProps {
  categories: ProductCategory[];
  selectedCategoryId?: string;
  onSelectCategory: (categoryId: string) => void;
  onSeeAllCategories: () => void;
}

export function CategoryShortcutGrid({
  categories,
  selectedCategoryId,
  onSelectCategory,
  onSeeAllCategories,
}: CategoryShortcutGridProps) {
  return (
    <View style={styles.sectionBlock}>
      <SectionHeader
        title="Shop by Category"
        actionLabel="See all"
        onActionPress={onSeeAllCategories}
      />
      <View style={styles.categoryGrid}>
        {categories.map((category) => {
          const isSelected = Boolean(selectedCategoryId && selectedCategoryId === category.id);
          return (
            <Pressable
              key={category.id}
              onPress={() => onSelectCategory(category.id)}
              style={styles.categoryItem}
            >
              {({ pressed }) => (
                <>
                  <View
                    style={[
                      styles.categoryIconTile,
                      (isSelected || pressed) && styles.categoryIconTileSelected,
                    ]}
                  >
                    <AppIcon name={category.icon} size={24} color={palette.primary} />
                  </View>
                  <Text style={[typography.labelSm, styles.categoryLabel]} numberOfLines={1}>
                    {category.label}
                  </Text>
                </>
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sectionBlock: {
    gap: spacing.gutterMd,
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: spacing.gutterMd,
  },
  categoryItem: {
    width: '18.5%',
    alignItems: 'center',
    gap: spacing.gutterXs,
  },
  categoryIconTile: {
    width: 56,
    height: 56,
    borderRadius: radii.lg,
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  categoryIconTileSelected: {
    backgroundColor: palette.primarySoft,
    borderColor: palette.primary,
  },
  categoryLabel: {
    color: palette.onSurface,
    textAlign: 'center',
  },
});
