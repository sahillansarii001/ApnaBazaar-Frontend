import { Pressable, StyleSheet } from 'react-native';
import { AppIcon } from '@/components/common/AppIcon';
import { NotificationDot, NumericBadge } from '@/components/common/StatusBadge';
import { palette, radii } from '@/theme/tokens';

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
        styles.circleButton,
        filledSurface ? styles.softSurfaceButton : styles.outlinedSurfaceButton,
        pressed && styles.pressedSurface,
      ]}
    >
      <AppIcon name={icon} size={20} color={palette.onSurface} />
      {badgeCount > 0 ? <NumericBadge value={badgeCount} /> : null}
      {showDot ? <NotificationDot /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  circleButton: {
    width: 40,
    height: 40,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outlinedSurfaceButton: {
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
  },
  softSurfaceButton: {
    backgroundColor: palette.surfaceContainer,
  },
  pressedSurface: {
    backgroundColor: palette.surfaceContainer,
  },
});
