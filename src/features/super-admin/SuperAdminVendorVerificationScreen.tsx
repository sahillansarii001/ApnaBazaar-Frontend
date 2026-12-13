import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ActionButton } from '@/components/ActionButton';
import { AppIcon } from '@/components/AppIcon';
import { BottomSheetModal } from '@/components/BottomSheetModal';
import { ContextualHeader } from '@/components/ScreenHeader';
import { StatusBadge } from '@/components/StatusBadge';
import { stitchImages } from '@/constants/stitchImages';
import { useSuperAdminStore } from '@/store/superAdminStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { VendorVerificationDoc } from '@/types/domain';

export function SuperAdminVendorVerificationScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const vendorApplications = useSuperAdminStore((state) => state.vendorApplications);
  const setVendorDecision = useSuperAdminStore((state) => state.setVendorDecision);

  const application = vendorApplications[0];
  const [previewDoc, setPreviewDoc] = useState<VendorVerificationDoc | null>(null);

  if (!application) return null;

  const badgeTone =
    application.status === 'approved'
      ? 'primary'
      : application.status === 'rejected'
        ? 'error'
        : 'accent';

  const badgeLabel =
    application.status === 'approved'
      ? 'Approved'
      : application.status === 'rejected'
        ? 'Rejected'
        : application.status === 'docs-requested'
          ? 'Docs Requested'
          : 'Pending Review';

  return (
    <View style={styles.screen}>
      <ContextualHeader
        title="Vendor Verification"
        subtitle={application.applicationCode}
        monoSubtitle
        onBack={() => router.back()}
        rightSlot={<StatusBadge label={badgeLabel} tone={badgeTone} pill />}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Shop Summary Card */}
        <View style={styles.summaryCard}>
          <Image
            source={stitchImages[application.imageKey]}
            style={styles.shopImg}
            contentFit="cover"
          />
          <View style={styles.summaryMeta}>
            <Text style={[typography.titleLg, styles.title]} numberOfLines={1}>
              {application.shopName}
            </Text>
            <Text style={[typography.bodySm, styles.subtitle]}>
              Owner: {application.ownerName}
            </Text>
            <Text style={[typography.bodySm, styles.subtitle]}>
              Submitted {application.submittedDate}
            </Text>
          </View>
        </View>

        {/* Registration Details */}
        <View style={styles.card}>
          <Text style={[typography.titleMd, styles.title]}>Registration Details</Text>
          <View style={styles.detailsList}>
            <View style={styles.detailRow}>
              <Text style={[typography.bodySm, styles.subtitle]}>Shop Address</Text>
              <Text style={[typography.labelMd, styles.detailValue]}>
                {application.address}
              </Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={[typography.bodySm, styles.subtitle]}>Contact Phone</Text>
              <Text style={[typography.labelMd, typography.tabular, styles.detailValue]}>
                {application.maskedPhone}
              </Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={[typography.bodySm, styles.subtitle]}>Categories</Text>
              <Text style={[typography.labelMd, styles.detailValue]}>
                {application.categories}
              </Text>
            </View>
          </View>
        </View>

        {/* Submitted Documents */}
        <View style={styles.section}>
          <Text style={[typography.titleMd, styles.title]}>
            Submitted Documents ({application.documents.length})
          </Text>
          {application.documents.map((doc) => (
            <View key={doc.id} style={styles.docCard}>
              <View style={styles.docLeft}>
                <View style={styles.docIconBox}>
                  <AppIcon name={doc.icon} size={20} color={palette.primary} />
                </View>
                <View style={styles.docMeta}>
                  <Text style={[typography.labelMd, styles.title]} numberOfLines={1}>
                    {doc.title}
                  </Text>
                  <Text style={[typography.monoMd, styles.subtitle]}>
                    {doc.referenceNumber}
                  </Text>
                </View>
              </View>
              <ActionButton
                label="Preview"
                variant="neutral"
                compact
                onPress={() => setPreviewDoc(doc)}
              />
            </View>
          ))}
        </View>

        <ActionButton
          label={
            application.status === 'docs-requested'
              ? 'Additional Documents Requested'
              : 'Request Additional Documents'
          }
          variant="secondary"
          onPress={() => setVendorDecision(application.id, 'docs-requested')}
        />
      </ScrollView>

      {/* Sticky Bottom Decision Bar */}
      <View
        style={[
          styles.stickyFooter,
          { paddingBottom: Math.max(insets.bottom, spacing.gutterMd) },
        ]}
      >
        <ActionButton
          label="Reject Application"
          variant="destructive"
          onPress={() => {
            setVendorDecision(application.id, 'rejected');
            router.back();
          }}
          style={styles.flexBtn}
        />
        <ActionButton
          label="Approve Vendor"
          onPress={() => {
            setVendorDecision(application.id, 'approved');
            router.back();
          }}
          style={styles.flexBtn}
        />
      </View>

      <BottomSheetModal
        visible={Boolean(previewDoc)}
        title={previewDoc?.title ?? 'Document Preview'}
        subtitle={`Reference: ${previewDoc?.referenceNumber ?? ''}`}
        onClose={() => setPreviewDoc(null)}
      >
        <View style={styles.docPreviewBox}>
          <AppIcon name={previewDoc?.icon ?? 'description'} size={36} color={palette.primary} />
          <Text style={[typography.labelLg, styles.title]}>{application.shopName}</Text>
          <Text style={[typography.bodySm, styles.subtitle]}>
            Document verified against KYC registry format and legible for audit.
          </Text>
        </View>
      </BottomSheetModal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.background,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.pageMargin,
    gap: spacing.gutterLg,
    paddingBottom: spacing.gutterXl,
  },
  summaryCard: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterMd,
    ...cardElevation,
  },
  shopImg: {
    width: 64,
    height: 64,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
  },
  summaryMeta: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    color: palette.onSurface,
  },
  subtitle: {
    color: palette.onSurfaceVariant,
  },
  card: {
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
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  detailValue: {
    color: palette.onSurface,
    textAlign: 'right',
    flexShrink: 1,
  },
  section: {
    gap: spacing.gutterSm,
  },
  docCard: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
    ...cardElevation,
  },
  docLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterMd,
    flex: 1,
    minWidth: 0,
  },
  docIconBox: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    backgroundColor: palette.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  docMeta: {
    flex: 1,
    minWidth: 0,
  },
  stickyFooter: {
    flexDirection: 'row',
    gap: spacing.gutterSm,
    backgroundColor: palette.surface,
    borderTopWidth: 1,
    borderTopColor: palette.outlineVariant,
    paddingHorizontal: spacing.pageMargin,
    paddingTop: spacing.gutterMd,
  },
  flexBtn: {
    flex: 1,
  },
  docPreviewBox: {
    backgroundColor: palette.surfaceContainerLow,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.lg,
    padding: spacing.gutterLg,
    alignItems: 'center',
    gap: spacing.gutterSm,
  },
});
