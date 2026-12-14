import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';
import { stitchImages } from '@/constants/stitchImages';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { PendingVendorApplication } from '@/types/domain';

interface VendorApplicationSummaryCardProps {
  application: PendingVendorApplication;
}

export function VendorApplicationSummaryCard({
  application,
}: VendorApplicationSummaryCardProps) {
  return (
    <>
      <View style={styles.summaryCard}>
        <Image
          source={stitchImages[application.imageKey]}
          style={styles.shopImage}
          contentFit="cover"
        />
        <View style={styles.summaryMetadata}>
          <Text style={[typography.titleLg, styles.titleText]} numberOfLines={1}>
            {application.shopName}
          </Text>
          <Text style={[typography.bodySm, styles.subtitleText]}>
            Owner: {application.ownerName}
          </Text>
          <Text style={[typography.bodySm, styles.subtitleText]}>
            Submitted {application.submittedDate}
          </Text>
        </View>
      </View>

      <View style={styles.detailsCard}>
        <Text style={[typography.titleMd, styles.titleText]}>Registration Details</Text>
        <View style={styles.detailsList}>
          <View style={styles.detailRow}>
            <Text style={[typography.bodySm, styles.detailLabel]}>Shop Address</Text>
            <Text style={[typography.labelMd, styles.detailValue]}>{application.address}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={[typography.bodySm, styles.detailLabel]}>Contact Phone</Text>
            <Text style={[typography.labelMd, typography.tabular, styles.detailValue]}>
              {application.maskedPhone}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={[typography.bodySm, styles.detailLabel]}>Categories</Text>
            <Text style={[typography.labelMd, styles.detailValue]}>
              {application.categories}
            </Text>
          </View>
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  summaryCard: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterMd,
    ...cardElevation,
  },
  shopImage: {
    width: 64,
    height: 64,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
  },
  summaryMetadata: {
    flex: 1,
    minWidth: 0,
  },
  titleText: {
    color: palette.onSurface,
  },
  subtitleText: {
    color: palette.onSurfaceVariant,
  },
  detailsCard: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    gap: spacing.gutterSm,
    ...cardElevation,
  },
  detailsList: {
    gap: 10,
    paddingTop: 4,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  detailLabel: {
    color: palette.onSurfaceVariant,
    flexShrink: 0,
  },
  detailValue: {
    color: palette.onSurface,
    textAlign: 'right',
    flex: 1,
  },
});
