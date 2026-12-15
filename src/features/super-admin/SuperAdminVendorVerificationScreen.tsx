import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { ActionButton } from '@/components/buttons/ActionButton';
import { AppIcon } from '@/components/common/AppIcon';
import { EmptyState } from '@/components/common/EmptyState';
import { StatusBadge } from '@/components/common/StatusBadge';
import { BottomSheetModal } from '@/components/modals/BottomSheetModal';
import { ContextualHeader } from '@/components/navigation/ContextualHeader';
import { StickyFooterBar } from '@/components/navigation/StickyFooterBar';
import { VendorApplicationSummaryCard } from '@/features/super-admin/components/VendorApplicationSummaryCard';
import { VendorSubmittedDocumentsSection } from '@/features/super-admin/components/VendorSubmittedDocumentsSection';
import { useSuperAdminStore } from '@/store/superAdminStore';
import { palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { VendorVerificationDoc } from '@/types/domain';

export function SuperAdminVendorVerificationScreen() {
  const router = useRouter();
  const vendorApplications = useSuperAdminStore((state) => state.vendorApplications);
  const setVendorDecision = useSuperAdminStore((state) => state.setVendorDecision);

  const pendingApplications = vendorApplications.filter((v) => v.status === 'pending');
  const pendingApplication = pendingApplications[0];
  const [previewDocument, setPreviewDocument] = useState<VendorVerificationDoc | null>(null);

  if (!pendingApplication) {
    return (
      <View style={styles.screenContainer}>
        <ContextualHeader title="Vendor Verification" onBack={() => router.back()} />
        <EmptyState
          icon="verified"
          title="All applications reviewed"
          description="There are no pending vendor KYC applications waiting for approval."
          actionLabel="Back to Dashboard"
          onActionPress={() => router.back()}
        />
      </View>
    );
  }

  const statusTone =
    pendingApplication.status === 'approved'
      ? 'primary'
      : pendingApplication.status === 'rejected'
        ? 'error'
        : 'accent';

  const statusLabel =
    pendingApplication.status === 'approved'
      ? 'Approved'
      : pendingApplication.status === 'rejected'
        ? 'Rejected'
        : pendingApplication.status === 'docs-requested'
          ? 'Docs Requested'
          : 'Pending Review';

  return (
    <View style={styles.screenContainer}>
      <ContextualHeader
        title="Vendor Verification"
        subtitle={pendingApplication.applicationCode}
        monoSubtitle
        onBack={() => router.back()}
        rightSlot={<StatusBadge label={statusLabel} tone={statusTone} pill />}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <VendorApplicationSummaryCard application={pendingApplication} />

        <VendorSubmittedDocumentsSection
          documents={pendingApplication.documents}
          onPreviewDocument={setPreviewDocument}
        />

        <ActionButton
          label={
            pendingApplication.status === 'docs-requested'
              ? 'Additional Documents Requested'
              : 'Request Additional Documents'
          }
          variant="secondary"
          onPress={() => setVendorDecision(pendingApplication.id, 'docs-requested')}
        />
      </ScrollView>

      <StickyFooterBar style={styles.footerRow}>
        <ActionButton
          label="Reject Application"
          variant="destructive"
          onPress={() => {
            setVendorDecision(pendingApplication.id, 'rejected');
          }}
          style={styles.flexActionButton}
        />
        <ActionButton
          label="Approve Vendor"
          onPress={() => {
            setVendorDecision(pendingApplication.id, 'approved');
          }}
          style={styles.flexActionButton}
        />
      </StickyFooterBar>

      <BottomSheetModal
        visible={Boolean(previewDocument)}
        title={previewDocument?.title ?? 'Document Preview'}
        subtitle={`Reference: ${previewDocument?.referenceNumber ?? ''}`}
        onClose={() => setPreviewDocument(null)}
      >
        <View style={styles.docPreviewBox}>
          <AppIcon
            name={previewDocument?.icon ?? 'description'}
            size={36}
            color={palette.primary}
          />
          <Text style={[typography.labelLg, styles.titleText, styles.centeredText]}>
            {pendingApplication.shopName}
          </Text>
          <Text style={[typography.bodySm, styles.subtitleText, styles.centeredText]}>
            Document verified against KYC registry format and legible for audit.
          </Text>
        </View>
      </BottomSheetModal>
    </View>
  );
}

const styles = StyleSheet.create({
  screenContainer: {
    flex: 1,
    backgroundColor: palette.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.pageMargin,
    gap: spacing.gutterLg,
    paddingBottom: spacing.gutterXl,
  },
  titleText: {
    color: palette.onSurface,
  },
  subtitleText: {
    color: palette.onSurfaceVariant,
  },
  centeredText: {
    textAlign: 'center',
  },
  footerRow: {
    gap: spacing.gutterSm,
  },
  flexActionButton: {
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
