import { StyleSheet, Text, View } from 'react-native';
import { ProgressBar } from '@/components/common/ProgressBar';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { GroupDeal } from '@/types/domain';
import { clampPercentage, formatRupees, formatUnitRate } from '@/utils/formatters';

interface DealTierBreakdownCardProps {
  deal: GroupDeal;
  selectedQuantity: number;
  estimatedSavings: number;
}

export function DealTierBreakdownCard({
  deal,
  selectedQuantity,
  estimatedSavings,
}: DealTierBreakdownCardProps) {
  const progressPercent = clampPercentage(deal.currentQuantity, deal.targetQuantity);
  const remainingQuantity = Math.max(0, deal.targetQuantity - deal.currentQuantity);

  return (
    <View style={styles.breakdownCard}>
      <View style={styles.priceSplitRow}>
        <View style={styles.livePriceCol}>
          <Text style={[typography.labelSm, styles.mutedText]}>CURRENT LIVE PRICE</Text>
          <View style={styles.livePriceRow}>
            <Text style={[typography.headlineLg, typography.tabular, styles.primaryText]}>
              {formatUnitRate(deal.currentPrice, deal.unitLabel)}
            </Text>
            <Text style={[typography.bodyMd, typography.tabular, styles.strikePrice]}>
              {formatUnitRate(deal.regularPrice, deal.unitLabel)}
            </Text>
          </View>
        </View>
        <View style={styles.savingsBlock}>
          <Text style={[typography.labelSm, styles.mutedText, styles.rightAlignedText]}>
            YOUR POTENTIAL SAVINGS
          </Text>
          <Text
            style={[
              typography.titleMd,
              typography.tabular,
              styles.primaryText,
              styles.rightAlignedText,
            ]}
          >
            Save {formatRupees(estimatedSavings)} on {selectedQuantity} {deal.unitLabel}
          </Text>
        </View>
      </View>

      <View style={styles.progressBlock}>
        <View style={styles.progressLabelsRow}>
          <Text style={[typography.labelMd, typography.tabular, styles.onSurfaceText, styles.flexShrinkText]}>
            {deal.currentQuantity} {deal.unitLabel} combined
          </Text>
          <Text
            style={[
              typography.labelMd,
              typography.tabular,
              styles.primaryText,
              styles.rightProgressText,
            ]}
          >
            Target: {deal.targetQuantity} {deal.unitLabel} ({remainingQuantity} {deal.unitLabel} left)
          </Text>
        </View>
        <ProgressBar progressPercent={progressPercent} height={12} />
      </View>

      <View style={styles.tierGrid}>
        {deal.tiers.map((tier, tierIndex) => {
          const isCurrentTier = tier.pricePerUnit === deal.currentPrice;
          const isNextTargetTier = tierIndex === deal.tiers.length - 1 && !isCurrentTier;
          return (
            <View
              key={tier.id}
              style={[
                styles.tierTile,
                isCurrentTier && styles.tierTileCurrent,
                isNextTargetTier && styles.tierTileNext,
              ]}
            >
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.8}
                style={[
                  typography.labelSm,
                  typography.tabular,
                  styles.tierCenterText,
                  {
                    color: isCurrentTier
                      ? palette.onPrimaryContainer
                      : isNextTargetTier
                        ? palette.onAccentContainer
                        : palette.onSurfaceVariant,
                  },
                ]}
              >
                {tier.rangeLabel}
              </Text>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.8}
                style={[
                  typography.labelMd,
                  typography.tabular,
                  styles.tierCenterText,
                  {
                    color: isCurrentTier
                      ? palette.onPrimaryContainer
                      : isNextTargetTier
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
    </View>
  );
}

const styles = StyleSheet.create({
  breakdownCard: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterLg,
    gap: spacing.gutterMd,
    ...cardElevation,
  },
  priceSplitRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  livePriceCol: {
    flex: 1,
    minWidth: 0,
  },
  livePriceRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    columnGap: spacing.gutterSm,
    rowGap: 2,
    marginTop: 2,
  },
  strikePrice: {
    color: palette.onSurfaceVariant,
    textDecorationLine: 'line-through',
  },
  savingsBlock: {
    flex: 1,
    minWidth: 0,
    alignItems: 'flex-end',
  },
  rightAlignedText: {
    textAlign: 'right',
  },
  progressBlock: {
    gap: spacing.gutterXs,
  },
  progressLabelsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterXs,
  },
  flexShrinkText: {
    flexShrink: 1,
  },
  rightProgressText: {
    flexShrink: 1,
    textAlign: 'right',
  },
  tierGrid: {
    flexDirection: 'row',
    gap: spacing.gutterXs,
    paddingTop: spacing.gutterXs,
  },
  tierTile: {
    flex: 1,
    minWidth: 0,
    padding: 6,
    borderRadius: radii.default,
    backgroundColor: palette.surfaceContainerLow,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    alignItems: 'center',
    gap: 2,
  },
  tierCenterText: {
    textAlign: 'center',
    width: '100%',
  },
  tierTileCurrent: {
    backgroundColor: palette.primaryContainer,
    borderColor: palette.primary,
  },
  tierTileNext: {
    backgroundColor: palette.accentContainer,
    borderColor: palette.accent,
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
