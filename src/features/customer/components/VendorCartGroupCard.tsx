import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';
import { QuantityStepper } from '@/components/buttons/QuantityStepper';
import { AppIcon } from '@/components/common/AppIcon';
import { StatusBadge } from '@/components/common/StatusBadge';
import { stitchImages } from '@/constants/stitchImages';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { CartShopGroup } from '@/types/domain';
import { formatRupees } from '@/utils/formatters';

interface VendorCartGroupCardProps {
  shopGroup: CartShopGroup;
  shopIndex: number;
  onIncrementItem: (cartItemId: string) => void;
  onDecrementItem: (cartItemId: string) => void;
}

export function VendorCartGroupCard({
  shopGroup,
  shopIndex,
  onIncrementItem,
  onDecrementItem,
}: VendorCartGroupCardProps) {
  const shopSubtotal = shopGroup.items.reduce(
    (runningTotal, cartItem) => runningTotal + cartItem.unitPrice * cartItem.quantity,
    0
  );

  return (
    <View style={styles.shopCard}>
      <View style={styles.shopHeader}>
        <View style={styles.shopHeaderLeft}>
          <AppIcon name="storefront" size={18} color={palette.primary} />
          <Text style={[typography.labelLg, styles.onSurfaceText]}>
            Shop {shopIndex + 1} – {shopGroup.shopName}
          </Text>
        </View>
        <Text style={[typography.labelSm, typography.tabular, styles.primaryText]}>
          {shopGroup.distanceKm} km • {shopGroup.packageLabel}
        </Text>
      </View>

      <View style={styles.itemsBody}>
        {shopGroup.items.map((cartItem, itemIndex) => (
          <View
            key={cartItem.id}
            style={[styles.itemRow, itemIndex > 0 && styles.itemDivider]}
          >
            <View style={styles.itemIdentity}>
              {cartItem.imageKey ? (
                <Image
                  source={stitchImages[cartItem.imageKey]}
                  style={styles.itemImage}
                  contentFit="cover"
                />
              ) : (
                <View style={styles.itemIconFallback}>
                  <AppIcon
                    name={cartItem.fallbackIcon ?? 'grocery'}
                    size={22}
                    color={palette.primary}
                  />
                </View>
              )}
              <View style={styles.itemMetadata}>
                <View style={styles.itemTitleRow}>
                  <Text style={[typography.labelLg, styles.onSurfaceText]} numberOfLines={1}>
                    {cartItem.name}
                  </Text>
                  {cartItem.isGroupDeal ? <StatusBadge label="Group" tone="primary" /> : null}
                </View>
                <Text style={[typography.bodySm, typography.tabular, styles.mutedText]}>
                  {cartItem.unitDetail}
                </Text>
              </View>
            </View>

            <View style={styles.itemQuantityActions}>
              <QuantityStepper
                size="compact"
                valueText={String(cartItem.quantity)}
                onDecrement={() => onDecrementItem(cartItem.id)}
                onIncrement={() => onIncrementItem(cartItem.id)}
              />
              <Text style={[typography.labelLg, typography.tabular, styles.lineTotal]}>
                {formatRupees(cartItem.unitPrice * cartItem.quantity)}
              </Text>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.shopFooter}>
        <Text style={[typography.bodySm, styles.mutedText]}>
          {shopGroup.shopName.replace(' Store', '')} Subtotal
        </Text>
        <Text style={[typography.labelLg, typography.tabular, styles.onSurfaceText]}>
          {formatRupees(shopSubtotal)}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  shopCard: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    overflow: 'hidden',
    ...cardElevation,
  },
  shopHeader: {
    backgroundColor: palette.surfaceContainerLow,
    borderBottomWidth: 1,
    borderBottomColor: palette.outlineVariant,
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: spacing.gutterSm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  shopHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
    flex: 1,
  },
  itemsBody: {
    paddingHorizontal: spacing.gutterMd,
  },
  itemRow: {
    paddingVertical: spacing.gutterMd,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  itemDivider: {
    borderTopWidth: 1,
    borderTopColor: palette.outlineVariant,
  },
  itemIdentity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
    flex: 1,
    minWidth: 0,
  },
  itemImage: {
    width: 48,
    height: 48,
    borderRadius: radii.default,
  },
  itemIconFallback: {
    width: 48,
    height: 48,
    borderRadius: radii.default,
    backgroundColor: palette.surfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemMetadata: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  itemTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  itemQuantityActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
  },
  lineTotal: {
    color: palette.onSurface,
    minWidth: 44,
    textAlign: 'right',
  },
  shopFooter: {
    backgroundColor: palette.surfaceContainerLow,
    borderTopWidth: 1,
    borderTopColor: palette.outlineVariant,
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: spacing.gutterSm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  onSurfaceText: {
    color: palette.onSurface,
  },
  mutedText: {
    color: palette.onSurfaceVariant,
  },
  primaryText: {
    color: palette.primary,
  },
});
