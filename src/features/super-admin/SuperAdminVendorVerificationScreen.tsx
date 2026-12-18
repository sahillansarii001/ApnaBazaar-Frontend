import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { ActionButton } from '@/components/buttons/ActionButton';
import { AppIcon } from '@/components/common/AppIcon';
import { EmptyState } from '@/components/common/EmptyState';
import { StatusBadge } from '@/components/common/StatusBadge';
import { FilterChipRow } from '@/components/forms/FilterChipRow';
import { BottomSheetModal, SheetDetailCard } from '@/components/modals/BottomSheetModal';
import { ContextualHeader } from '@/components/navigation/ContextualHeader';
import { StickyFooterBar } from '@/components/navigation/StickyFooterBar';
import { VendorApplicationSummaryCard } from '@/features/super-admin/components/VendorApplicationSummaryCard';
import { VendorSubmittedDocumentsSection } from '@/features/super-admin/components/VendorSubmittedDocumentsSection';
import { useSuperAdminStore } from '@/store/superAdminStore';
import { palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { PendingVendorApplication, VendorVerificationDoc } from '@/types/domain';
import { RefreshableScrollView } from '@/components/common/RefreshableScrollView';
import { useWorkspaceRefresh } from '@/hooks/useWorkspaceRefresh';

type QueueFilter = 'pending' | 'docs-requested' | 'approved' | 'rejected' | 'all';

const STATUS_META: Record<
  PendingVendorApplication['status'],
  { label: string; tone: 'primary' | 'accent' | 'error' }
> = {
  pending: { label: 'Pending Review', tone: 'accent' },
  'docs-requested': { label: 'Docs Requested', tone: 'accent' },
  approved: { label: 'Approved', tone: 'primary' },
  rejected: { label: 'Rejected', tone: 'error' },
};

export function SuperAdminVendorVerificationScreen() {
  const { refreshing, onRefresh, isLoading } = useWorkspaceRefresh();

  const router = useRouter();
  const vendorApplications = useSuperAdminStore((state) => state.vendorApplications);
  const setVendorDecision = useSuperAdminStore((state) => state.setVendorDecision);

  const [queueFilter, setQueueFilter] = useState<QueueFilter>('pending');
  const [selectedAppId, setSelectedAppId] = useState<string | null>(null);
  const [previewDocument, setPreviewDocument] = useState<VendorVerificationDoc | null>(null);
  const [reviewActionModal, setReviewActionModal] = useState<
    'rejected' | 'docs-requested' | null
  >(null);
  const [reviewNote, setReviewNote] = useState('');
  const [isSubmittingDecision, setIsSubmittingDecision] = useState(false);
  const [decisionError, setDecisionError] = useState<string | null>(null);

  const filterChips = useMemo(() => {
    const countOf = (status: PendingVendorApplication['status']) =>
      vendorApplications.filter((app) => app.status === status).length;
    return [
      { id: 'pending', label: `Pending (${countOf('pending')})` },
      { id: 'docs-requested', label: `Docs Req (${countOf('docs-requested')})` },
      { id: 'approved', label: `Approved (${countOf('approved')})` },
      { id: 'rejected', label: `Rejected (${countOf('rejected')})` },
      { id: 'all', label: `All (${vendorApplications.length})` },
    ];
  }, [vendorApplications]);

  const filteredApplications = useMemo(() => {
    if (queueFilter === 'all') return vendorApplications;
    return vendorApplications.filter((app) => app.status === queueFilter);
  }, [queueFilter, vendorApplications]);

  const activeApplication =
    filteredApplications.find((app) => app.id === selectedAppId) ??
    filteredApplications[0] ??
    null;

  const submitDecision = async (
    decision: 'approved' | 'rejected' | 'docs-requested',
    note?: string
  ) => {
    if (!activeApplication || isSubmittingDecision) return;
    setDecisionError(null);
    setIsSubmittingDecision(true);
    try {
      await setVendorDecision(activeApplication.id, decision, note);
      setReviewActionModal(null);
      setReviewNote('');
    } catch (error) {
      setDecisionError(
        error instanceof Error ? error.message : 'Unable to save verification decision.'
      );
    } finally {
      setIsSubmittingDecision(false);
    }
  };

  if (vendorApplications.length === 0) {
    return (
      <View style={styles.screenContainer}>
        <ContextualHeader title="Vendor Verification" onBack={() => router.back()} />
        <EmptyState
          icon="verified"
          title="No vendor applications yet"
          description="Submitted grocery vendor applications will appear here for KYC review."
          actionLabel="Back to Dashboard"
          onActionPress={() => router.back()}
        />
      </View>
    );
  }

  const badgeMeta = activeApplication
    ? STATUS_META[activeApplication.status]
    : { label: 'Queue Empty', tone: 'soft' as const };


  return (
    <View style={styles.screenContainer}>
      <ContextualHeader
        title="Vendor Verification"
        subtitle={activeApplication?.applicationCode ?? `${vendorApplications.length} ${vendorApplications.length === 1 ? 'vendor' : 'vendors'}`}
        monoSubtitle={Boolean(activeApplication)}
        onBack={() => router.back()}
        rightSlot={<StatusBadge label={badgeMeta.label} tone={badgeMeta.tone} pill />}
      />

      <View style={styles.filterStrip}>
        <FilterChipRow
          options={filterChips}
          selectedId={queueFilter}
          onSelect={(nextFilter) => {
            setQueueFilter(nextFilter as QueueFilter);
            setSelectedAppId(null);
            setDecisionError(null);
          }}
        />
      </View>

      {!activeApplication ? (
        <EmptyState
          icon="verified"
          title={`No ${queueFilter.replace('-', ' ')} applications`}
          description="Switch to another status filter above to inspect other shops."
          actionLabel="View All Shops"
          onActionPress={() => setQueueFilter('all')}
        />
      ) : (
        <>
          <RefreshableScrollView refreshing={refreshing} onRefresh={onRefresh} isLoading={isLoading}
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {filteredApplications.length > 1 ? (
              <RefreshableScrollView refreshing={refreshing} onRefresh={onRefresh} isLoading={isLoading}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.queueSwitcherRow}
              >
                {filteredApplications.map((application) => {
                  const isSelected = application.id === activeApplication.id;
                  return (
                    <Pressable
                      key={application.id}
                      onPress={() => {
                        setSelectedAppId(application.id);
                        setDecisionError(null);
                      }}
                      style={[
                        styles.queuePill,
                        isSelected && styles.queuePillSelected,
                      ]}
                    >
                      <Text
                        style={[
                          typography.labelSm,
                          isSelected ? styles.onPrimaryText : styles.titleText,
                        ]}
                        numberOfLines={1}
                      >
                        {`${application.shopName} • ${application.applicationCode}`}
                      </Text>
                    </Pressable>
                  );
                })}
              </RefreshableScrollView>
            ) : null}

            {decisionError ? (
              <View style={styles.errorBanner}>
                <Text style={[typography.bodySm, styles.errorText]}>{decisionError}</Text>
              </View>
            ) : null}

            <VendorApplicationSummaryCard application={activeApplication} />

            <VendorSubmittedDocumentsSection
              documents={activeApplication.documents}
              onPreviewDocument={setPreviewDocument}
            />

            {activeApplication.status !== 'approved' ? (
              <ActionButton
                label={
                  activeApplication.status === 'docs-requested'
                    ? 'Update Document Request Note'
                    : 'Request Additional Documents'
                }
                variant="secondary"
                disabled={isSubmittingDecision}
                onPress={() => {
                  setReviewNote('');
                  setDecisionError(null);
                  setReviewActionModal('docs-requested');
                }}
              />
            ) : null}
          </RefreshableScrollView>

          <StickyFooterBar style={styles.footerRow}>
            {activeApplication.status !== 'rejected' ? (
              <ActionButton
                label="Reject Application"
                variant="destructive"
                disabled={isSubmittingDecision}
                onPress={() => {
                  setReviewNote('');
                  setDecisionError(null);
                  setReviewActionModal('rejected');
                }}
                style={styles.flexActionButton}
              />
            ) : null}
            {activeApplication.status !== 'approved' ? (
              <ActionButton
                label={isSubmittingDecision ? 'Approving...' : 'Approve Vendor'}
                loading={isSubmittingDecision}
                onPress={() => {
                  void submitDecision('approved');
                }}
                style={styles.flexActionButton}
              />
            ) : null}
          </StickyFooterBar>
        </>
      )}

      <BottomSheetModal
        visible={Boolean(previewDocument)}
        title={previewDocument?.title ?? 'Document Preview'}
        subtitle={`Reference: ${previewDocument?.referenceNumber ?? ''}`}
        onClose={() => setPreviewDocument(null)}
      >
        <View style={styles.docPreviewModalBody}>
          <View style={styles.docPreviewBox}>
            <AppIcon
              name={previewDocument?.icon ?? 'description'}
              size={36}
              color={palette.primary}
            />
            <Text style={[typography.labelLg, styles.titleText, styles.centeredText]}>
              {activeApplication?.shopName ?? ''}
            </Text>
            <Text style={[typography.bodySm, styles.subtitleText, styles.centeredText]}>
              Document submitted for Apna बाजार merchant KYC verification.
            </Text>
          </View>
          {previewDocument ? (
            <SheetDetailCard
              rows={[
                { label: 'Document Type', value: previewDocument.title },
                { label: 'Reference No.', value: previewDocument.referenceNumber, tabular: true },
                {
                  label: 'Verification Status',
                  value: (previewDocument.status ?? 'PENDING').replace(/_/g, ' '),
                  tone: previewDocument.status === 'APPROVED' ? 'primary' : 'default',
                },
                ...(previewDocument.reviewNote
                  ? [{ label: 'Reviewer Note', value: previewDocument.reviewNote }]
                  : []),
              ]}
            />
          ) : null}
        </View>
      </BottomSheetModal>

      <BottomSheetModal
        visible={Boolean(reviewActionModal)}
        title={
          reviewActionModal === 'rejected'
            ? 'Reject Vendor Application'
            : 'Request Additional Documents'
        }
        subtitle={`${activeApplication?.shopName ?? ''} (${activeApplication?.applicationCode ?? ''})`}
        onClose={() => {
          setReviewActionModal(null);
          setReviewNote('');
        }}
      >
        <View style={styles.noteModalBody}>
          <Text style={[typography.labelMd, styles.titleText]}>
            {reviewActionModal === 'rejected'
              ? 'Reason for rejection (shared with vendor)'
              : 'Specify required documents (shared with vendor)'}
          </Text>
          <TextInput
            value={reviewNote}
            onChangeText={setReviewNote}
            placeholder={
              reviewActionModal === 'rejected'
                ? 'e.g. Shop address mismatch or incomplete KYC details'
                : 'e.g. Upload FSSAI certificate and GST / Udyam registration'
            }
            placeholderTextColor={palette.onSurfaceVariant}
            style={styles.noteInput}
            multiline
          />
          <View style={styles.modalActionsRow}>
            <ActionButton
              label="Cancel"
              variant="neutral"
              onPress={() => setReviewActionModal(null)}
              style={styles.flexActionButton}
            />
            <ActionButton
              label={
                reviewActionModal === 'rejected' ? 'Confirm Reject' : 'Send Request'
              }
              variant={reviewActionModal === 'rejected' ? 'destructive' : 'primary'}
              loading={isSubmittingDecision}
              onPress={() => {
                if (!reviewActionModal) return;
                void submitDecision(
                  reviewActionModal,
                  reviewNote.trim() || undefined
                );
              }}
              style={styles.flexActionButton}
            />
          </View>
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
  filterStrip: {
    backgroundColor: palette.surface,
    borderBottomWidth: 1,
    borderBottomColor: palette.outlineVariant,
    paddingHorizontal: spacing.pageMargin,
    paddingVertical: spacing.gutterSm,
  },
  queueSwitcherRow: {
    gap: spacing.gutterSm,
  },
  queuePill: {
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: spacing.gutterSm,
    borderRadius: radii.full,
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
  },
  queuePillSelected: {
    backgroundColor: palette.primary,
    borderColor: palette.primary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.pageMargin,
    gap: spacing.gutterLg,
    paddingBottom: spacing.gutterXl,
  },
  errorBanner: {
    backgroundColor: palette.errorContainer,
    borderRadius: radii.md,
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: spacing.gutterSm,
  },
  errorText: {
    color: palette.error,
  },
  titleText: {
    color: palette.onSurface,
  },
  onPrimaryText: {
    color: palette.onPrimary,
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
  docPreviewModalBody: {
    gap: spacing.gutterMd,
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
  noteModalBody: {
    gap: spacing.gutterMd,
  },
  noteInput: {
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.md,
    backgroundColor: palette.surfaceContainerLow,
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: spacing.gutterSm,
    minHeight: 84,
    textAlignVertical: 'top',
    color: palette.onSurface,
    fontFamily: 'Inter_500Medium',
    fontSize: 14,
  },
  modalActionsRow: {
    flexDirection: 'row',
    gap: spacing.gutterSm,
  },
});
