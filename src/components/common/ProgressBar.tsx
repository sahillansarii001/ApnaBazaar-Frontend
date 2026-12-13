import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { motionDurations, palette, radii } from '@/theme/tokens';

interface ProgressBarProps {
  progressPercent: number;
  height?: number;
  fillColor?: string;
}

export function ProgressBar({
  progressPercent,
  height = 10,
  fillColor = palette.secondary,
}: ProgressBarProps) {
  const clampedPercent = Math.max(0, Math.min(100, progressPercent));
  const animatedWidthPercent = useSharedValue(clampedPercent);

  useEffect(() => {
    animatedWidthPercent.value = withTiming(clampedPercent, {
      duration: motionDurations.progressFill,
    });
  }, [animatedWidthPercent, clampedPercent]);

  const fillAnimatedStyle = useAnimatedStyle(() => ({
    width: `${animatedWidthPercent.value}%`,
  }));

  return (
    <View style={[styles.track, { height }]}>
      <Animated.View style={[styles.fill, { backgroundColor: fillColor }, fillAnimatedStyle]} />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: '100%',
    borderRadius: radii.full,
    backgroundColor: palette.surfaceContainer,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: radii.full,
  },
});
