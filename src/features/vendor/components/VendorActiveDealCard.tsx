import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';
import { ProgressBar } from '@/components/common/ProgressBar';
import { StatusBadge } from '@/components/common/StatusBadge';
import { stitchImages } from '@/constants/stitchImages';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { GroupDeal } from '@/types/domain';
import { clampPercentage, formatRupees } from '@/utils/formatters';

interface VendorActiveDealCardProps {
  deal: GroupDeal;
  showTierMatrix: boolean;
}

export function VendorActiveDealCard({
  deal,
  showTierMatrix,
}: VendorActiveDealCardProps) {
  const progressPercent = clampPercentage(deal.currentQuantity, deal.targetQuantity);
  const remainingQuantity = Math.max(0, deal.targetQuantity - deal.currentQuantity);
  const unitSuffix = deal.unitLabel === 'packs' ? '' : `/${deal.unitLabel}`;

  return (
    <View style={styles.dealCard}>
      <View style={styles.dealTopRow}>
        <Image
          source={stitchImages[deal.imageKey]}
          style={styles.dealThumbnail}
          contentFit="cover"
        />
        <View style={styles.dealMetadata}>
          <View style={styles.badgeRow}>
            <StatusBadge label={deal.timeRemainingText} tone="accent" />
            <Text style={[typography.labelSm, typography.tabular, styles.subtitleText]}>
              {deal.participantsCount} {deal.participantsCount === 1 ? 'buyer' : 'buyers'}
            </Text>
          </View>
          <Text style={[typography.titleMd, styles.titleText]}>{deal.productTitle}</Text>
          <Text style={[typography.bodySm, typography.tabular, styles.primaryText]}>
            Current Tier: {formatRupees(deal.currentPrice)}
            {unitSuffix} • Next: {formatRupees(deal.nextTierPrice)}
            {unitSuffix}
          </Text>
        </View>
      </View>

      <View style={styles.progressSection}>
        <View style={styles.progressLabelsRow}>
          <Text style={[typography.labelMd, typography.tabular, styles.titleText]}>
            {deal.currentQuantity} / {deal.targetQuantity} {deal.unitLabel} target
          </Text>
          <Text style={[typography.labelSm, typography.tabular, styles.subtitleText]}>
            {remainingQuantity} {deal.unitLabel} to go
          </Text>
        </View>
        <ProgressBar progressPercent={progressPercent} />
      </View>

      {showTierMatrix ? (
        <View style={styles.tierRow}>
          {deal.tiers.map((tier, tierIndex) => {
            const isCurrentTier = tierIndex === 2;
            const isMaxTier = tierIndex === 3;
            return (
              <View
                key={tier.id}
                style={[
                  styles.tierBox,
                  isCurrentTier && styles.tierBoxCurrent,
                  isMaxTier && styles.tierBoxMax,
                ]}
              >
                <Text
                  style={[
                    typography.labelSm,
                    typography.tabular,
                    {
                      color: isCurrentTier
                        ? palette.onPrimaryContainer
                        : isMaxTier
                          ? palette.onAccentContainer
                          : palette.onSurfaceVariant,
                    },
                  ]}
                >
                  {tier.rangeLabel.replace(' kg', '')}
                </Text>
                <Text
                  style={[
                    typography.labelSm,
                    typography.tabular,
                    {
                      color: isCurrentTier
                        ? palette.onPrimaryContainer
                        : isMaxTier
                          ? palette.onAccentContainer
                          : palette.onSurface,
                    },
                  ]}
                >
                  {formatRupees(tier.pricePerUnit)}
                  {isCurrentTier ? ' ✓' : ''}
                </Text>
              </View>
            );
          })}
        </View>
      ) : null}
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
    width: 64,
    height: 64,
    borderRadius: radii.default,
  },
  dealMetadata: {
    flex: 1,
    gap: 4,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  progressSection: {
    gap: 4,
  },
  progressLabelsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tierRow: {
    flexDirection: 'row',
    gap: 4,
  },
  tierBox: {
    flex: 1,
    padding: 6,
    borderRadius: radii.default,
    backgroundColor: palette.surfaceContainerLow,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    alignItems: 'center',
  },
  tierBoxCurrent: {
    backgroundColor: palette.primaryContainer,
    borderColor: palette.primary,
  },
  tierBoxMax: {
    backgroundColor: palette.accentContainer,
    borderColor: palette.accent,
  },
});
