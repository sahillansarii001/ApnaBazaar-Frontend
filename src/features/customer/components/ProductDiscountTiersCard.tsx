import { StyleSheet, Text, View } from 'react-native';
import { AppIcon } from '@/components/common/AppIcon';
import { StatusBadge } from '@/components/common/StatusBadge';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { GroupDiscountTier } from '@/types/domain';
import { formatUnitRate } from '@/utils/formatters';

interface ProductDiscountTiersCardProps {
  tiers: GroupDiscountTier[];
  unitLabel: string;
}

export function ProductDiscountTiersCard({
  tiers,
  unitLabel,
}: ProductDiscountTiersCardProps) {
  return (
    <View style={styles.tiersCard}>
      <View style={styles.tiersHeader}>
        <View style={styles.tiersTitleGroup}>
          <AppIcon name="groups" size={20} color={palette.primary} />
          <Text style={[typography.titleMd, styles.onSurfaceText]}>Group Discount Tiers</Text>
        </View>
        <StatusBadge label="Up to 20% OFF" tone="accent" />
      </View>

      <View style={styles.tiersGrid}>
        {tiers.map((tier, tierIndex) => {
          const isLiveTier = tierIndex === 2;
          const isMaxTier = tierIndex === tiers.length - 1;
          return (
            <View
              key={tier.id}
              style={[
                styles.tierBox,
                isLiveTier && styles.tierBoxLive,
                isMaxTier && styles.tierBoxMax,
              ]}
            >
              <Text
                style={[
                  typography.bodySm,
                  typography.tabular,
                  {
                    color: isLiveTier
                      ? palette.onPrimaryContainer
                      : isMaxTier
                        ? palette.onAccentContainer
                        : palette.onSurfaceVariant,
                  },
                ]}
              >
                {tier.rangeLabel}
                {isLiveTier ? ' (Live)' : ''}
              </Text>
              <Text
                style={[
                  typography.labelLg,
                  typography.tabular,
                  {
                    color: isLiveTier
                      ? palette.onPrimaryContainer
                      : isMaxTier
                        ? palette.onAccentContainer
                        : palette.onSurface,
                  },
                ]}
              >
                {formatUnitRate(tier.pricePerUnit, unitLabel)}
              </Text>
            </View>
          );
        })}
      </View>

      <Text style={[typography.bodySm, styles.mutedText]}>
        Final group discount depends on the eligible combined quantity for the same shop, product, and active campaign before deadline.
      </Text>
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
  tiersCard: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    gap: spacing.gutterMd,
    ...cardElevation,
  },
  tiersHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  tiersTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterXs,
  },
  tiersGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.gutterSm,
  },
  tierBox: {
    width: '48.5%',
    padding: spacing.gutterSm,
    borderRadius: radii.md,
    backgroundColor: palette.surfaceContainerLow,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tierBoxLive: {
    backgroundColor: palette.primaryContainer,
    borderColor: palette.primary,
  },
  tierBoxMax: {
    backgroundColor: palette.accentContainer,
    borderColor: palette.accent,
  },
});
