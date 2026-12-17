import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';
import { ActionButton } from '@/components/buttons/ActionButton';
import { StatusBadge } from '@/components/common/StatusBadge';
import { stitchImages } from '@/constants/stitchImages';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { VendorInventoryItem } from '@/types/domain';
import { formatRupees } from '@/utils/formatters';

interface VendorInventoryCardProps {
  inventoryItem: VendorInventoryItem;
  onRestock: (productId: string) => void;
  onEdit: (inventoryItem: VendorInventoryItem) => void;
}

export function VendorInventoryCard({
  inventoryItem,
  onRestock,
  onEdit,
}: VendorInventoryCardProps) {
  return (
    <View style={styles.inventoryCard}>
      <Image
        source={
          inventoryItem.imageUrl
            ? { uri: inventoryItem.imageUrl }
            : stitchImages[inventoryItem.imageKey]
        }
        style={styles.productThumbnail}
        contentFit="cover"
      />
      <View style={styles.productDetails}>
        <View style={styles.titleRow}>
          <Text style={[typography.labelLg, styles.titleText]} numberOfLines={1}>
            {inventoryItem.name}
          </Text>
          <StatusBadge
            label={inventoryItem.isLowStock ? 'Low Stock' : 'Active'}
            tone={inventoryItem.isLowStock ? 'accent' : 'primary'}
          />
        </View>
        <Text
          style={[
            typography.bodySm,
            typography.tabular,
            { color: inventoryItem.isLowStock ? palette.error : palette.onSurfaceVariant },
          ]}
        >
          {inventoryItem.isLowStock
            ? `${inventoryItem.packSize} • Only ${inventoryItem.stockCount} ${inventoryItem.stockUnit} left`
            : `${inventoryItem.packSize} • Stock: ${inventoryItem.stockCount} ${inventoryItem.stockUnit}`}
        </Text>
        <View style={styles.cardFooter}>
          <Text style={[typography.titleMd, typography.tabular, styles.titleText]}>
            {formatRupees(inventoryItem.price)}
          </Text>
          {inventoryItem.isLowStock ? (
            <ActionButton
              label="Restock"
              compact
              onPress={() => onRestock(inventoryItem.id)}
            />
          ) : (
            <ActionButton
              label="Edit"
              variant="soft"
              compact
              onPress={() => onEdit(inventoryItem)}
            />
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  titleText: {
    color: palette.onSurface,
    flexShrink: 1,
  },
  inventoryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterMd,
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    ...cardElevation,
  },
  productThumbnail: {
    width: 64,
    height: 64,
    borderRadius: radii.default,
  },
  productDetails: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterXs,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 4,
  },
});
