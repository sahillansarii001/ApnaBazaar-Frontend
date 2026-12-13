import type { ReactNode } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { MAX_MOBILE_FRAME_WIDTH, palette } from '@/theme/tokens';

interface MobileViewportFrameProps {
  children: ReactNode;
}

/** Constrains desktop web previews to a 430px phone width while rendering native builds full-bleed. */
export function MobileViewportFrame({ children }: MobileViewportFrameProps) {
  if (Platform.OS !== 'web') {
    return <View style={styles.nativeContainer}>{children}</View>;
  }

  return (
    <View style={styles.webBackdrop}>
      <View style={styles.webPhoneShell}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  nativeContainer: {
    flex: 1,
    backgroundColor: palette.background,
  },
  webBackdrop: {
    flex: 1,
    backgroundColor: palette.surfaceContainerHigh,
    alignItems: 'center',
  },
  webPhoneShell: {
    flex: 1,
    width: '100%',
    maxWidth: MAX_MOBILE_FRAME_WIDTH,
    backgroundColor: palette.background,
  },
});
