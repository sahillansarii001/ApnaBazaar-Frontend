import { Pressable, StyleSheet, Text, View } from 'react-native';
import { StatusBadge } from '@/components/common/StatusBadge';
import { palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { ProductOfferByShop } from '@/types/domain';
import { formatUnitRate } from '@/utils/formatters';

interface NearbyShopOffersSectionProps {
  offers: ProductOfferByShop[];
  selectedShopId?: string;
  unitLabel: string;
  onSelectShop: (shopId: string) => void;
}

export function NearbyShopOffersSection({
  offers,
  selectedShopId,
  unitLabel,
  onSelectShop,
}: NearbyShopOffersSectionProps) {
  return (
    <View style={styles.offersSection}>
      <Text style={[typography.titleMd, styles.onSurfaceText]}>Available at Nearby Shops</Text>
      {offers.map((shopOffer) => {
        const isSelected = shopOffer.shopId === selectedShopId;
        return (
          <Pressable
            key={shopOffer.shopId}
            onPress={() => onSelectShop(shopOffer.shopId)}
            style={[styles.shopOfferCard, isSelected && styles.shopOfferCardSelected]}
          >
            <View style={styles.offerDetails}>
              <View style={styles.offerTitleRow}>
                <Text style={[typography.labelLg, styles.onSurfaceText]}>
                  {shopOffer.shopName}
                </Text>
                {isSelected ? <StatusBadge label="Selected" tone="soft" /> : null}
              </View>
              <Text style={[typography.bodySm, styles.mutedText]}>
                {shopOffer.distanceKm} km •{' '}
                {shopOffer.hasActiveGroupDeal
                  ? shopOffer.joinedQuantityText
                  : 'Individual order only'}
              </Text>
            </View>
            <Text
              style={[
                typography.labelLg,
                typography.tabular,
                { color: isSelected ? palette.primary : palette.onSurface },
              ]}
            >
              {formatUnitRate(shopOffer.unitPrice, unitLabel)}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  onSurfaceText: {
    color: palette.onSurface,
  },
  mutedText: {
    color: palette.onSurfaceVariant,
  },
  offersSection: {
    gap: spacing.gutterSm,
  },
  shopOfferCard: {
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  shopOfferCardSelected: {
    borderColor: palette.primary,
  },
  offerDetails: {
    flex: 1,
    gap: 2,
  },
  offerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterXs,
  },
});
