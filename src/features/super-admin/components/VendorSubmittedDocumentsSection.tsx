import { StyleSheet, Text, View } from 'react-native';
import { ActionButton } from '@/components/buttons/ActionButton';
import { AppIcon } from '@/components/common/AppIcon';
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
      {documents.map((kycDocument) => (
        <View key={kycDocument.id} style={styles.documentCard}>
          <View style={styles.documentIdentity}>
            <View style={styles.documentIconBox}>
              <AppIcon name={kycDocument.icon} size={20} color={palette.primary} />
            </View>
            <View style={styles.documentMetadata}>
              <Text style={[typography.labelMd, styles.titleText]} numberOfLines={1}>
                {kycDocument.title}
              </Text>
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
      ))}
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
  },
});
