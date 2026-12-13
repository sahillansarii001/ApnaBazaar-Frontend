import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppIcon } from '@/components/AppIcon';
import { NotificationDot, NumericBadge } from '@/components/StatusBadge';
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
      <View style={styles.contextualRow}>
        <View style={[styles.contextualLeft, centeredTitle && styles.centeredLeft]}>
          <Pressable
            onPress={onBack}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            style={({ pressed }) => [
              styles.backBtn,
              pressed && { backgroundColor: palette.surfaceContainer },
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

interface IconCircleButtonProps {
  icon: string;
  onPress: () => void;
  accessibilityLabel: string;
  badgeCount?: number;
  showDot?: boolean;
  filledSurface?: boolean;
}

export function IconCircleButton({
  icon,
  onPress,
  accessibilityLabel,
  badgeCount = 0,
  showDot = false,
  filledSurface = false,
}: IconCircleButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [
        styles.circleBtn,
        filledSurface ? styles.circleBtnSoft : styles.circleBtnOutlined,
        pressed && { backgroundColor: palette.surfaceContainer },
      ]}
    >
      <AppIcon name={icon} size={20} color={palette.onSurface} />
      {badgeCount > 0 ? <NumericBadge value={badgeCount} /> : null}
      {showDot ? <NotificationDot /> : null}
    </Pressable>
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
  contextualRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  contextualLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
    flex: 1,
    minWidth: 0,
  },
  centeredLeft: {
    flex: 0,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: radii.full,
    backgroundColor: palette.surfaceContainer,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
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
  circleBtn: {
    width: 40,
    height: 40,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleBtnOutlined: {
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
  },
  circleBtnSoft: {
    backgroundColor: palette.surfaceContainer,
  },
});
