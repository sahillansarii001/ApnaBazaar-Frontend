import { StyleSheet, Text, View } from 'react-native';
import { AppIcon } from '@/components/common/AppIcon';
import { palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { GroupDeal } from '@/types/domain';
import { formatUnitRate } from '@/utils/formatters';

/** Explains locked-tier pricing guarantees when collective demand stays shy of the stretch target. */
export function PriceProtectionNoticeCard({ deal }: { deal: GroupDeal }) {
  return (
    <View style={styles.guaranteeCard}>
      <AppIcon name="shield" size={20} color={palette.primary} />
      <View style={styles.guaranteeCopy}>
        <Text style={[typography.labelLg, styles.guaranteeTitle]}>
          Price Protection Guarantee
        </Text>
        <Text style={[typography.bodySm, styles.guaranteeBody]}>
          If the {deal.targetQuantity} {deal.unitLabel} target is not reached before the deadline, your order stays locked at the achieved {formatUnitRate(deal.currentPrice, deal.unitLabel)} tier. You will not be charged a higher price without consent.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  guaranteeCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.gutterSm,
    backgroundColor: palette.primarySoft,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
  },
  guaranteeCopy: {
    flex: 1,
    gap: 4,
  },
  guaranteeTitle: {
    color: palette.onPrimaryContainer,
  },
  guaranteeBody: {
    color: palette.onPrimaryContainer,
  },
});
