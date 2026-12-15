import { StyleSheet, Text, View } from 'react-native';
import { ActionButton } from '@/components/buttons/ActionButton';
import { AppIcon } from '@/components/common/AppIcon';
import { StatusBadge } from '@/components/common/StatusBadge';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { VendorVerificationDoc } from '@/types/domain';

interface VendorSubmittedDocumentsSectionProps {
  documents: VendorVerificationDoc[];
  onPreviewDocument: (document: VendorVerificationDoc) => void;
}

export function VendorSubmittedDocumentsSection({
  documents,
  onPreviewDocument,
}: VendorSubmittedDocumentsSectionProps) {
  return (
    <View style={styles.sectionBlock}>
      <Text style={[typography.titleMd, styles.titleText]}>
        Submitted Documents ({documents.length})
      </Text>
      {documents.length === 0 ? (
        <View style={styles.emptyNoticeCard}>
          <View style={styles.documentIconBox}>
            <AppIcon name="info" size={20} color={palette.primary} />
          </View>
          <View style={styles.documentMetadata}>
            <Text style={[typography.labelMd, styles.titleText]}>
              No KYC files attached yet
            </Text>
            <Text style={[typography.bodySm, styles.subtitleText]}>
              This vendor completed contact &amp; storefront location onboarding. Approve directly or request additional documents below.
            </Text>
          </View>
        </View>
      ) : (
        documents.map((kycDocument) => {
          const docStatus = kycDocument.status ?? 'PENDING';
          const statusTone =
            docStatus === 'APPROVED'
              ? 'primary'
              : docStatus === 'REJECTED'
                ? 'error'
                : 'accent';

          return (
            <View key={kycDocument.id} style={styles.documentCard}>
              <View style={styles.documentIdentity}>
                <View style={styles.documentIconBox}>
                  <AppIcon name={kycDocument.icon} size={20} color={palette.primary} />
                </View>
                <View style={styles.documentMetadata}>
                  <View style={styles.docHeaderRow}>
                    <Text style={[typography.labelMd, styles.titleText, styles.flexTitle]} numberOfLines={1}>
                      {kycDocument.title}
                    </Text>
                    <StatusBadge
                      label={docStatus.replace(/_/g, ' ')}
                      tone={statusTone}
                      pill
                    />
                  </View>
                  <Text style={[typography.monoMd, styles.subtitleText]}>
                    {kycDocument.referenceNumber}
                  </Text>
                </View>
              </View>
              <ActionButton
                label="Preview"
                variant="neutral"
                compact
                onPress={() => onPreviewDocument(kycDocument)}
              />
            </View>
          );
        })
      )}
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
  sectionBlock: {
    gap: spacing.gutterSm,
  },
  emptyNoticeCard: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterMd,
    ...cardElevation,
  },
  documentCard: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
    ...cardElevation,
  },
  documentIdentity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterMd,
    flex: 1,
    minWidth: 0,
  },
  documentIconBox: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    backgroundColor: palette.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  documentMetadata: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  docHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterXs,
  },
  flexTitle: {
    flex: 1,
  },
});
