import type { ReactNode } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { palette, spacing } from '@/theme/tokens';

interface StickyFooterBarProps {
  children: ReactNode;
  style?: ViewStyle;
}

export function StickyFooterBar({ children, style }: StickyFooterBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.footerContainer,
        { paddingBottom: Math.max(insets.bottom, spacing.gutterMd) },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  footerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterMd,
    backgroundColor: palette.surface,
    borderTopWidth: 1,
    borderTopColor: palette.outlineVariant,
    paddingHorizontal: spacing.pageMargin,
    paddingTop: spacing.gutterMd,
  },
});
