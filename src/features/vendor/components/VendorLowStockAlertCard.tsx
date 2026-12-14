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
  if (lowStockCount <= 0) {
    return null;
  }

  return (
    <Pressable onPress={onPress} style={styles.lowStockBanner}>
      <View style={styles.lowStockLeft}>
        <AppIcon name="warning" size={22} color={palette.onAccentContainer} />
        <View style={styles.lowStockTextBlock}>
          <Text style={[typography.labelLg, styles.accentAlertText]}>
            {lowStockCount} Low-Stock {lowStockCount === 1 ? 'Item' : 'Items'}
          </Text>
          <Text style={[typography.bodySm, styles.accentAlertText]}>
            Review inventory levels to restock products.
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
