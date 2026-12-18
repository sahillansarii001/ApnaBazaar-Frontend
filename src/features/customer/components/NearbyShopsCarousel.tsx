import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AppIcon } from '@/components/common/AppIcon';
import { SectionHeader } from '@/components/common/SectionHeader';
import { StatusBadge } from '@/components/common/StatusBadge';
import { stitchImages } from '@/constants/stitchImages';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { ShopSummary } from '@/types/domain';
import { RefreshableScrollView } from '@/components/common/RefreshableScrollView';
import { useWorkspaceRefresh } from '@/hooks/useWorkspaceRefresh';

interface NearbyShopsCarouselProps {
  shops: ShopSummary[];
  onPressShop: () => void;
}

export function NearbyShopsCarousel({ shops, onPressShop }: NearbyShopsCarouselProps) {
  const { refreshing, onRefresh, isLoading } = useWorkspaceRefresh();


  return (
    <View style={styles.sectionBlock}>
      <SectionHeader
        title="Nearby Grocery Shops"
        subtitle={`${shops.length} ${shops.length === 1 ? 'store' : 'stores'} open`}
      />
      <RefreshableScrollView refreshing={refreshing} onRefresh={onRefresh} isLoading={isLoading}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.shopsScrollContent}
      >
        {shops.map((shop) => (
          <Pressable
            key={shop.id}
            onPress={onPressShop}
            style={[styles.shopCard, !shop.imageKey && styles.shopCardPadded]}
          >
            {shop.imageKey ? (
              <>
                <Image
                  source={stitchImages[shop.imageKey]}
                  style={styles.shopBannerImage}
                  contentFit="cover"
                />
                <View style={styles.shopCardBody}>
                  <View style={styles.shopHeaderRow}>
                    <Text style={[typography.labelLg, styles.onSurfaceText]} numberOfLines={1}>
                      {shop.name}
                    </Text>
                    <StatusBadge label={`${shop.rating} ★`} tone="soft" />
                  </View>
                  <Text style={[typography.bodySm, styles.mutedText]}>{shop.subtitle}</Text>
                </View>
              </>
            ) : (
              <>
                <View style={styles.shopHeaderRow}>
                  <View style={styles.shopIconTile}>
                    <AppIcon
                      name={shop.icon ?? 'storefront'}
                      size={22}
                      color={palette.primary}
                    />
                  </View>
                  <StatusBadge label={`${shop.rating} ★`} tone="soft" />
                </View>
                <View>
                  <Text style={[typography.labelLg, styles.onSurfaceText]}>{shop.name}</Text>
                  <Text style={[typography.bodySm, styles.mutedText]}>{shop.subtitle}</Text>
                </View>
              </>
            )}
          </Pressable>
        ))}
      </RefreshableScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  sectionBlock: {
    gap: spacing.gutterMd,
  },
  shopsScrollContent: {
    gap: spacing.gutterMd,
    paddingBottom: 2,
  },
  shopCard: {
    width: 224,
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    overflow: 'hidden',
    ...cardElevation,
  },
  shopCardPadded: {
    padding: spacing.gutterMd,
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  shopBannerImage: {
    width: '100%',
    height: 96,
  },
  shopCardBody: {
    padding: spacing.gutterMd,
    gap: spacing.gutterXs,
  },
  shopHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  shopIconTile: {
    width: 40,
    height: 40,
    borderRadius: radii.lg,
    backgroundColor: palette.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  onSurfaceText: {
    color: palette.onSurface,
  },
  mutedText: {
    color: palette.onSurfaceVariant,
  },
});
