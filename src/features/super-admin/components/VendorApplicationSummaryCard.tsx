import { Image } from 'expo-image';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { AppIcon } from '@/components/common/AppIcon';
import { StatusBadge } from '@/components/common/StatusBadge';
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
  const imageSource = application.coverUrl
    ? { uri: application.coverUrl }
    : stitchImages[application.imageKey];

  const localityText = [
    application.area,
    application.city,
    application.state,
    application.pinCode ? `- ${application.pinCode}` : '',
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <>
      <View style={styles.summaryCard}>
        <Image source={imageSource} style={styles.shopImage} contentFit="cover" />
        <View style={styles.summaryMetadata}>
          <View style={styles.shopHeadingRow}>
            <Text style={[typography.titleLg, styles.titleText, styles.flexTitle]} numberOfLines={1}>
              {application.shopName}
            </Text>
            {application.emailVerified ? (
              <StatusBadge label="OTP Verified" tone="primary" pill />
            ) : null}
          </View>
          <Text style={[typography.bodySm, styles.subtitleText]}>
            Owner: {application.ownerName}
          </Text>
          <Text style={[typography.bodySm, styles.subtitleText]}>
            {application.applicationCode} • Submitted {application.submittedDate}
          </Text>
        </View>
      </View>

      <View style={styles.detailsCard}>
        <Text style={[typography.titleMd, styles.titleText]}>Registration &amp; Contact Details</Text>
        <View style={styles.detailsList}>
          <View style={styles.detailRow}>
            <Text style={[typography.bodySm, styles.detailLabel]}>Shop Address</Text>
            <Text style={[typography.labelMd, styles.detailValue]}>{application.address}</Text>
          </View>
          {localityText ? (
            <View style={styles.detailRow}>
              <Text style={[typography.bodySm, styles.detailLabel]}>Locality / PIN</Text>
              <Text style={[typography.labelMd, styles.detailValue]}>{localityText}</Text>
            </View>
          ) : null}
          <View style={styles.detailRow}>
            <Text style={[typography.bodySm, styles.detailLabel]}>Contact Phone</Text>
            <Text style={[typography.labelMd, typography.tabular, styles.detailValue]}>
              {application.ownerPhone || application.maskedPhone}
            </Text>
          </View>
          {application.ownerEmail ? (
            <View style={styles.detailRow}>
              <Text style={[typography.bodySm, styles.detailLabel]}>Owner Email</Text>
              <Text style={[typography.labelMd, styles.detailValue]} numberOfLines={1}>
                {application.ownerEmail}
              </Text>
            </View>
          ) : null}
          <View style={styles.detailRow}>
            <Text style={[typography.bodySm, styles.detailLabel]}>Categories</Text>
            <Text style={[typography.labelMd, styles.detailValue]}>
              {application.categories}
            </Text>
          </View>
          {application.mapLink ? (
            <View style={styles.detailRow}>
              <Text style={[typography.bodySm, styles.detailLabel]}>Map Location</Text>
              <Pressable
                onPress={() => {
                  void Linking.openURL(application.mapLink!).catch(() => {});
                }}
                style={styles.mapLinkPill}
              >
                <AppIcon name="my_location" size={14} color={palette.primary} />
                <Text style={[typography.labelSm, styles.mapLinkText]}>Open Map Pin</Text>
              </Pressable>
            </View>
          ) : null}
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
    width: 68,
    height: 68,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
  },
  summaryMetadata: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  shopHeadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterXs,
  },
  flexTitle: {
    flex: 1,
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
  mapLinkPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.gutterSm,
    paddingVertical: 4,
    borderRadius: radii.full,
    backgroundColor: palette.primarySoft,
  },
  mapLinkText: {
    color: palette.primary,
  },
});
