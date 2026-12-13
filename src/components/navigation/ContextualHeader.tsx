import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppIcon } from '@/components/common/AppIcon';
import { palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';

interface ContextualHeaderProps {
  title: string;
  subtitle?: string;
  monoSubtitle?: boolean;
  onBack: () => void;
  rightSlot?: ReactNode;
  centeredTitle?: boolean;
}

export function ContextualHeader({
  title,
  subtitle,
  monoSubtitle = false,
  onBack,
  rightSlot,
  centeredTitle = false,
}: ContextualHeaderProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.headerContainer, { paddingTop: Math.max(insets.top, 10) }]}>
      <View style={styles.headerRow}>
        <View style={[styles.leadingGroup, centeredTitle && styles.centeredLeadingGroup]}>
          <Pressable
            onPress={onBack}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            style={({ pressed }) => [
              styles.backButton,
              pressed && styles.backButtonPressed,
            ]}
          >
            <AppIcon name="arrow_back" size={20} color={palette.onSurface} />
          </Pressable>
          {!centeredTitle ? (
            <View style={styles.titleBlock}>
              <Text style={[typography.titleMd, styles.titleText]} numberOfLines={1}>
                {title}
              </Text>
              {subtitle ? (
                <Text
                  style={[
                    monoSubtitle ? typography.monoMd : typography.bodySm,
                    { color: monoSubtitle ? palette.primary : palette.onSurfaceVariant },
                  ]}
                  numberOfLines={1}
                >
                  {subtitle}
                </Text>
              ) : null}
            </View>
          ) : null}
        </View>

        {centeredTitle ? (
          <Text style={[typography.titleMd, styles.titleText]} numberOfLines={1}>
            {title}
          </Text>
        ) : null}

        <View style={styles.rightSlot}>{rightSlot}</View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  headerContainer: {
    backgroundColor: palette.surface,
    borderBottomWidth: 1,
    borderBottomColor: palette.outlineVariant,
    paddingHorizontal: spacing.pageMargin,
    paddingBottom: spacing.gutterMd,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  leadingGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
    flex: 1,
    minWidth: 0,
  },
  centeredLeadingGroup: {
    flex: 0,
  },
  backButton: {
    width: 36,
    height: 36,
    borderRadius: radii.full,
    backgroundColor: palette.surfaceContainer,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backButtonPressed: {
    backgroundColor: palette.surfaceContainer,
  },
  titleBlock: {
    flex: 1,
    minWidth: 0,
  },
  titleText: {
    color: palette.onSurface,
  },
  rightSlot: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
  },
});
