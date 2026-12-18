import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AppIcon } from '@/components/common/AppIcon';
import { StatusBadge } from '@/components/common/StatusBadge';
import { stitchImages } from '@/constants/stitchImages';
import { palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';

interface GroupBuyingPromoBannerProps {
  liveDealsCount: number;
  onPress: () => void;
}

export function GroupBuyingPromoBanner({
  liveDealsCount,
  onPress,
}: GroupBuyingPromoBannerProps) {
  return (
    <Pressable onPress={onPress} style={styles.promoBanner}>
      <View style={styles.copyColumn}>
        <StatusBadge
          label="GROUP BUYING"
          tone="accentSolid"
          icon="groups"
          style={styles.promoBadge}
        />
        <View>
          <Text style={[typography.titleLg, styles.promoTitle]}>
            Save up to 25% with neighbours
          </Text>
          <Text style={[typography.bodySm, styles.promoSubtitle]}>
            Combine orders at your building to unlock wholesale rates.
          </Text>
        </View>
        <View style={styles.ctaRow}>
          <Text style={[typography.labelMd, styles.ctaLabel]}>
            Explore {liveDealsCount} Live {liveDealsCount === 1 ? 'Deal' : 'Deals'}
          </Text>
          <AppIcon name="arrow_forward" size={16} color={palette.onPrimary} />
        </View>
      </View>
      <Image
        source={stitchImages.promoGroupBuying}
        style={styles.bannerImage}
        contentFit="cover"
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  promoBanner: {
    flexDirection: 'row',
    backgroundColor: palette.primary,
    borderRadius: radii.xl,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    minHeight: 150,
  },
  copyColumn: {
    flex: 7,
    padding: spacing.gutterLg,
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  promoBadge: {
    borderRadius: radii.sm,
  },
  promoTitle: {
    color: palette.onPrimary,
  },
  promoSubtitle: {
    color: palette.primaryContainer,
    marginTop: 4,
  },
  ctaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  ctaLabel: {
    color: palette.onPrimary,
  },
  bannerImage: {
    flex: 5,
    minHeight: 150,
  },
});
