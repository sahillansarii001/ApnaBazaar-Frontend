import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';
import { ActionButton } from '@/components/buttons/ActionButton';
import { ProgressBar } from '@/components/common/ProgressBar';
import { StatusBadge } from '@/components/common/StatusBadge';
import { stitchImages } from '@/constants/stitchImages';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { GroupDeal } from '@/types/domain';
import { clampPercentage, formatRupees } from '@/utils/formatters';

interface GroupDealFeedCardProps {
  deal: GroupDeal;
  onJoinPress: (dealId: string) => void;
}

export function GroupDealFeedCard({ deal, onJoinPress }: GroupDealFeedCardProps) {
  const progressPercent = clampPercentage(deal.currentQuantity, deal.targetQuantity);
  const remainingQuantity = Math.max(0, deal.targetQuantity - deal.currentQuantity);

  return (
    <View style={styles.dealCard}>
      <View style={styles.dealTopRow}>
        <Image
          source={stitchImages[deal.imageKey]}
          style={styles.dealThumbnail}
          contentFit="cover"
        />
        <View style={styles.dealMetadata}>
          <View style={styles.dealMetaTopRow}>
            <StatusBadge label={deal.timeRemainingText} tone="accent" icon="schedule" />
            <Text style={[typography.labelSm, typography.tabular, styles.subtitleText]}>
              {deal.participantsCount} {deal.participantsCount === 1 ? 'participant' : 'participants'}
            </Text>
          </View>
          <Text style={[typography.titleMd, styles.titleText]}>{deal.title}</Text>
          <Text style={[typography.bodySm, styles.subtitleText]}>
            {deal.shopName} • {deal.distanceKm} km
          </Text>
        </View>
      </View>

      <View style={styles.progressSection}>
        <View style={styles.progressLabelsRow}>
          <Text style={[typography.labelMd, typography.tabular, styles.primaryText]}>
            Current: {deal.currentQuantity} {deal.unitLabel} / Target: {deal.targetQuantity}{' '}
            {deal.unitLabel}
          </Text>
          <Text style={[typography.labelSm, typography.tabular, styles.subtitleText]}>
            {remainingQuantity} {deal.unitLabel} remaining
          </Text>
        </View>
        <ProgressBar progressPercent={progressPercent} />
      </View>

      <View style={styles.dealFooterRow}>
        <View style={styles.priceColumn}>
          <View style={styles.priceRow}>
            <Text style={[typography.titleLg, typography.tabular, styles.titleText]}>
              {formatRupees(deal.currentPrice)}
              {deal.unitLabel === 'packs' ? '' : `/${deal.unitLabel}`}
            </Text>
            <Text style={[typography.bodySm, typography.tabular, styles.strikePrice]}>
              {formatRupees(deal.regularPrice)}
            </Text>
          </View>
          <Text style={[typography.labelSm, typography.tabular, styles.primaryText]}>
            {deal.nextTierThresholdText}
          </Text>
        </View>
        <ActionButton
          label="Join Group"
          compact
          onPress={() => onJoinPress(deal.id)}
          style={styles.joinAction}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  titleText: {
    color: palette.onSurface,
  },
  subtitleText: {
    color: palette.onSurfaceVariant,
  },
  primaryText: {
    color: palette.primary,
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
    backgroundColor: palette.surfaceContainerLow,
  },
  dealMetadata: {
    flex: 1,
    minWidth: 0,
    gap: spacing.gutterXs,
  },
  dealMetaTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterXs,
  },
  progressSection: {
    gap: spacing.gutterXs,
  },
  progressLabelsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterXs,
  },
  dealFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
    paddingTop: spacing.gutterSm,
    borderTopWidth: 1,
    borderTopColor: palette.outlineVariant,
  },
  priceColumn: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  priceRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    gap: spacing.gutterXs,
  },
  joinAction: {
    flexShrink: 0,
  },
  strikePrice: {
    color: palette.onSurfaceVariant,
    textDecorationLine: 'line-through',
  },
});
