import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ProgressBar } from '@/components/common/ProgressBar';
import { SectionHeader } from '@/components/common/SectionHeader';
import { StatusBadge } from '@/components/common/StatusBadge';
import { stitchImages } from '@/constants/stitchImages';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { GroupDeal } from '@/types/domain';
import { clampPercentage, formatUnitRate } from '@/utils/formatters';

interface FeaturedGroupDealCardProps {
  deal: GroupDeal;
  onOpenDeal: (dealId: string) => void;
  onViewAllDeals: () => void;
}

export function FeaturedGroupDealCard({
  deal,
  onOpenDeal,
  onViewAllDeals,
}: FeaturedGroupDealCardProps) {
  const progressPercent = clampPercentage(deal.currentQuantity, deal.targetQuantity);
  const remainingQuantity = Math.max(0, deal.targetQuantity - deal.currentQuantity);

  return (
    <View style={styles.sectionBlock}>
      <SectionHeader
        title="Active Group Deals"
        trailingBadge={<StatusBadge label="Live" tone="primary" />}
        actionLabel="View all"
        onActionPress={onViewAllDeals}
      />

      <Pressable onPress={() => onOpenDeal(deal.id)} style={styles.dealCard}>
        <View style={styles.dealTopRow}>
          <Image
            source={stitchImages[deal.imageKey]}
            style={styles.dealThumbnail}
            contentFit="cover"
          />
          <View style={styles.dealMetaColumn}>
            <View style={styles.dealBadgeRow}>
              <StatusBadge label={deal.timeRemainingText} tone="accent" icon="schedule" />
              <Text style={[typography.labelSm, typography.tabular, styles.mutedText]}>
                {deal.participantsCount} joined
              </Text>
            </View>
            <Text style={[typography.titleMd, styles.onSurfaceText]}>{deal.productTitle}</Text>
            <Text style={[typography.bodySm, styles.mutedText]}>
              {deal.shopName} • {deal.distanceKm} km away
            </Text>
          </View>
        </View>

        <View style={styles.progressSection}>
          <View style={styles.progressLabelsRow}>
            <Text style={[typography.labelMd, typography.tabular, styles.primaryText]}>
              {deal.currentQuantity} {deal.unitLabel} / {deal.targetQuantity} {deal.unitLabel} combined
            </Text>
            <Text style={[typography.labelSm, typography.tabular, styles.mutedText]}>
              {remainingQuantity} {deal.unitLabel} to{' '}
              {formatUnitRate(deal.nextTierPrice, deal.unitLabel)}
            </Text>
          </View>
          <ProgressBar progressPercent={progressPercent} />
        </View>

        <View style={styles.dealFooterRow}>
          <View style={styles.priceCluster}>
            <Text style={[typography.titleLg, typography.tabular, styles.onSurfaceText]}>
              {formatUnitRate(deal.currentPrice, deal.unitLabel)}
            </Text>
            <Text style={[typography.bodySm, typography.tabular, styles.strikePrice]}>
              ₹{deal.regularPrice}
            </Text>
            <Text style={[typography.labelSm, typography.tabular, styles.primaryText]}>
              Next: {formatUnitRate(deal.nextTierPrice, deal.unitLabel)}
            </Text>
          </View>
          <View style={styles.joinPill}>
            <Text style={[typography.labelMd, styles.joinPillText]}>Join Group</Text>
          </View>
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  sectionBlock: {
    gap: spacing.gutterMd,
  },
  dealCard: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    gap: spacing.gutterMd,
    ...cardElevation,
  },
  dealTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.gutterMd,
  },
  dealThumbnail: {
    width: 80,
    height: 80,
    borderRadius: radii.default,
    backgroundColor: palette.surfaceContainer,
  },
  dealMetaColumn: {
    flex: 1,
    gap: spacing.gutterXs,
    minWidth: 0,
  },
  dealBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterXs,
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
  progressSection: {
    gap: spacing.gutterXs,
  },
  progressLabelsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterXs,
  },
  dealFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.gutterXs,
    borderTopWidth: 1,
    borderTopColor: palette.outlineVariant,
  },
  priceCluster: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.gutterSm,
  },
  strikePrice: {
    color: palette.onSurfaceVariant,
    textDecorationLine: 'line-through',
  },
  joinPill: {
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: 6,
    borderRadius: radii.md,
    backgroundColor: palette.primary,
  },
  joinPillText: {
    color: palette.onPrimary,
  },
});
