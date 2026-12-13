import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AppIcon } from '@/components/common/AppIcon';
import { palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';

interface VendorLowStockAlertCardProps {
  lowStockCount: number;
  onPress: () => void;
}

export function VendorLowStockAlertCard({
  lowStockCount,
  onPress,
}: VendorLowStockAlertCardProps) {
  return (
    <Pressable onPress={onPress} style={styles.lowStockBanner}>
      <View style={styles.lowStockLeft}>
        <AppIcon name="warning" size={22} color={palette.onAccentContainer} />
        <View style={styles.lowStockTextBlock}>
          <Text style={[typography.labelLg, styles.accentAlertText]}>
            {lowStockCount + 3} Low-Stock Items
          </Text>
          <Text style={[typography.bodySm, styles.accentAlertText]}>
            Fortune Oil (6 left), Tata Salt (12 left)
          </Text>
        </View>
      </View>
      <Text style={[typography.labelMd, styles.updateLinkText]}>Update</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  lowStockBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
    backgroundColor: palette.accentContainer,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
  },
  lowStockLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
    flex: 1,
  },
  lowStockTextBlock: {
    flex: 1,
  },
  accentAlertText: {
    color: palette.onAccentContainer,
  },
  updateLinkText: {
    color: palette.onAccentContainer,
    textDecorationLine: 'underline',
  },
});
