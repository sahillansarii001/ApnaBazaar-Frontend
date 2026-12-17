import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { QuantityStepper } from '@/components/buttons/QuantityStepper';
import { stitchImages } from '@/constants/stitchImages';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { ProductItem } from '@/types/domain';
import { formatRupees } from '@/utils/formatters';

interface ProductCatalogCardProps {
  product: ProductItem;
  cartQuantity?: number;
  onOpenProduct: (productId: string) => void;
  onAddProductToCart: (product: ProductItem) => void;
  onIncrementQuantity?: () => void;
  onDecrementQuantity?: () => void;
}

export function ProductCatalogCard({
  product,
  cartQuantity = 0,
  onOpenProduct,
  onAddProductToCart,
  onIncrementQuantity,
  onDecrementQuantity,
}: ProductCatalogCardProps) {
  return (
    <Pressable onPress={() => onOpenProduct(product.id)} style={styles.productCard}>
      <View style={styles.productSummaryBlock}>
        <View style={styles.imageContainer}>
          <Image
            source={
              product.imageUrl
                ? { uri: product.imageUrl }
                : stitchImages[product.imageKey]
            }
            style={styles.productImage}
            contentFit="cover"
          />
          <View style={styles.discountBadge}>
            <Text style={[typography.labelSm, typography.tabular, styles.discountBadgeText]}>
              {product.discountPercent}% OFF
            </Text>
          </View>
        </View>
        <View>
          <Text style={[typography.labelLg, styles.titleText]} numberOfLines={1}>
            {product.name}
          </Text>
          <Text style={[typography.bodySm, styles.subtitleText]} numberOfLines={1}>
            {product.packSummary}
          </Text>
        </View>
      </View>

      <View style={styles.cardFooter}>
        <View style={styles.pricePair}>
          <Text style={[typography.titleMd, typography.tabular, styles.titleText]}>
            {formatRupees(product.price)}
          </Text>
          <Text style={[typography.bodySm, typography.tabular, styles.mrpStrikeText]}>
            {formatRupees(product.mrp)}
          </Text>
        </View>
        {cartQuantity > 0 && onIncrementQuantity && onDecrementQuantity ? (
          <QuantityStepper
            size="compact"
            valueText={String(cartQuantity)}
            onDecrement={onDecrementQuantity}
            onIncrement={onIncrementQuantity}
          />
        ) : (
          <Pressable
            onPress={(event) => {
              event.stopPropagation?.();
              onAddProductToCart(product);
            }}
            style={styles.addMiniButton}
          >
            <Text style={[typography.labelMd, styles.addMiniButtonText]}>Add</Text>
          </Pressable>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  productCard: {
    width: '48%',
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
    ...cardElevation,
  },
  productSummaryBlock: {
    gap: spacing.gutterSm,
  },
  imageContainer: {
    width: '100%',
    height: 112,
    borderRadius: radii.default,
    backgroundColor: palette.surfaceContainerLow,
    overflow: 'hidden',
    position: 'relative',
  },
  productImage: {
    width: '100%',
    height: '100%',
  },
  discountBadge: {
    position: 'absolute',
    top: 6,
    left: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radii.sm,
    backgroundColor: palette.accent,
  },
  discountBadgeText: {
    color: palette.onAccent,
  },
  titleText: {
    color: palette.onSurface,
  },
  subtitleText: {
    color: palette.onSurfaceVariant,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterXs,
    paddingTop: spacing.gutterXs,
  },
  pricePair: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    columnGap: 4,
  },
  mrpStrikeText: {
    color: palette.onSurfaceVariant,
    textDecorationLine: 'line-through',
  },
  addMiniButton: {
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: 5,
    borderRadius: radii.md,
    backgroundColor: palette.primary,
  },
  addMiniButtonText: {
    color: palette.onPrimary,
  },
});
