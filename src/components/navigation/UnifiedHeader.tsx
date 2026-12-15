import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BrandLockup } from '@/components/common/BrandLockup';
import { palette, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';

interface UnifiedHeaderProps {
  /** Left side content - typically location/building selector or role-specific info */
  leftSlot?: React.ReactNode;
  /** Right side action buttons */
  rightSlot?: React.ReactNode;
  /** Optional greeting text (shown on customer) */
  greeting?: string;
  /** Optional tagline */
  tagline?: string;
  /** Show brand logo on right (default: true) */
  showBrandLogo?: boolean;
}

export function UnifiedHeader({
  leftSlot,
  rightSlot,
  greeting,
  tagline,
  showBrandLogo = true,
}: UnifiedHeaderProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.stickyHeader, { paddingTop: Math.max(insets.top, 10) }]}>
      <View style={styles.topRow}>
        <View style={styles.leftContainer}>{leftSlot}</View>
        <View style={styles.rightContainer}>
          {rightSlot}
          {showBrandLogo && <BrandLockup />}
        </View>
      </View>

      {(greeting || tagline) && (
        <View style={styles.greetingRow}>
          <View style={styles.greetingTextBlock}>
            {greeting && <Text style={[typography.headlineMd, styles.greetingTitle]}>{greeting}</Text>}
            {tagline && <Text style={[typography.bodySm, styles.taglineText]}>{tagline}</Text>}
          </View>
          {showBrandLogo && <BrandLockup />}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  stickyHeader: {
    backgroundColor: palette.surface,
    borderBottomWidth: 1,
    borderBottomColor: palette.outlineVariant,
    paddingHorizontal: spacing.pageMargin,
    paddingBottom: spacing.gutterMd,
    gap: spacing.gutterMd,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  leftContainer: {
    flex: 1,
    minWidth: 0,
  },
  rightContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
  },
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  greetingTextBlock: {
    flex: 1,
  },
  greetingTitle: {
    color: palette.onSurface,
  },
  taglineText: {
    color: palette.onSurfaceVariant,
  },
});