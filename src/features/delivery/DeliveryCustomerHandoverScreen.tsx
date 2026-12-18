import { useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Linking, Platform, StyleSheet, Text, TextInput, View } from 'react-native';
import { ActionButton } from '@/components/buttons/ActionButton';
import { AppIcon } from '@/components/common/AppIcon';
import { EmptyState } from '@/components/common/EmptyState';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ContextualHeader } from '@/components/navigation/ContextualHeader';
import { StickyFooterBar } from '@/components/navigation/StickyFooterBar';
import { appEnv } from '@/constants/env';
import { PickupQrScannerCard } from '@/features/delivery/components/PickupQrScannerCard';
import { useDeliveryStore } from '@/store/deliveryStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import { formatRupees } from '@/utils/formatters';
import { RefreshableScrollView } from '@/components/common/RefreshableScrollView';
import { useWorkspaceRefresh } from '@/hooks/useWorkspaceRefresh';

export function DeliveryCustomerHandoverScreen() {
  const { refreshing, onRefresh, isLoading } = useWorkspaceRefresh();

  const router = useRouter();
  const assignments = useDeliveryStore((state) => state.assignments);
  const verifyPackageQrToken = useDeliveryStore((state) => state.verifyPackageQrToken);
  const completeActiveDelivery = useDeliveryStore((state) => state.completeActiveDelivery);

  const activeAssignment =
    assignments.find((assignment) => assignment.status === 'active') ?? assignments[0];
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [isLiveScannerOpen, setIsLiveScannerOpen] = useState(false);
  const [handoverQrToken, setHandoverQrToken] = useState('');
  const [isVerifyingQr, setIsVerifyingQr] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);
  const [handoverError, setHandoverError] = useState<string | null>(null);

  if (!activeAssignment) {
    return (
      <View style={styles.screen}>
        <ContextualHeader title="Customer Delivery" onBack={() => router.back()} />
        <EmptyState
          icon="check_circle"
          title="No active delivery handover"
          description="Accept and pick up an assignment before completing customer handover."
          actionLabel="View Requests"
          onActionPress={() => router.replace('/(delivery)/requests')}
        />
      </View>
    );
  }

  const verifiedHandoverCount = activeAssignment.packages.filter((pkg) =>
    appEnv.useMockData ? pkg.verified : Boolean(pkg.handoverVerified)
  ).length;
  const allHandoverVerified =
    activeAssignment.packages.length > 0 &&
    verifiedHandoverCount === activeAssignment.packages.length;
  const nextPendingHandoverPackage = activeAssignment.packages.find((pkg) =>
    appEnv.useMockData ? !pkg.verified : !pkg.handoverVerified
  );

  const handleToggleHandoverCamera = async () => {
    setHandoverError(null);
    if (Platform.OS === 'web') {
      setHandoverError('Use the Handover QR token / package code field below on web.');
      return;
    }
    if (cameraPermission?.granted) {
      setIsLiveScannerOpen((wasOpen) => !wasOpen);
      return;
    }
    const perm = await requestCameraPermission();
    if (perm.granted) {
      setIsLiveScannerOpen(true);
    } else {
      setHandoverError('Camera permission denied. Enter customer handover code manually below.');
    }
  };

  const handleVerifyHandoverQr = async (rawToken: string) => {
    const trimmed = rawToken.trim();
    if (!trimmed) {
      setHandoverError('Enter or scan the Customer Handover QR token before verifying.');
      return;
    }
    setHandoverError(null);
    if (appEnv.useMockData) {
      setHandoverQrToken('');
      return;
    }
    setIsVerifyingQr(true);
    try {
      const verifiedCode = await verifyPackageQrToken(
        activeAssignment.id,
        trimmed,
        'HANDOVER'
      );
      if (!verifiedCode) {
        setHandoverError('Handover QR token could not be verified for this package.');
      } else {
        setHandoverQrToken('');
        setIsLiveScannerOpen(false);
      }
    } catch (error) {
      setHandoverError(
        error instanceof Error ? error.message : 'Unable to verify customer handover QR.'
      );
    } finally {
      setIsVerifyingQr(false);
    }
  };

  const handleCompleteDelivery = async () => {
    setHandoverError(null);
    const trimmedToken = handoverQrToken.trim();
    if (!appEnv.useMockData && !allHandoverVerified && !trimmedToken) {
      setHandoverError(
        'Customer Handover QR verification is required. Ask the customer for their Handover QR from My Orders.'
      );
      return;
    }

    setIsCompleting(true);
    try {
      await completeActiveDelivery(
        activeAssignment.id,
        trimmedToken || undefined
      );
      router.replace('/(delivery)');
    } catch (error) {
      setHandoverError(
        error instanceof Error
          ? error.message
          : 'Unable to complete delivery without valid handover verification.'
      );
    } finally {
      setIsCompleting(false);
    }
  };


  return (
    <View style={styles.screen}>
      <ContextualHeader
        title="Customer Delivery"
        subtitle={`${activeAssignment.orderNumber} • ${activeAssignment.packages.length} ${
          activeAssignment.packages.length === 1 ? 'Package' : 'Packages'
        }`}
        monoSubtitle
        onBack={() => router.back()}
        rightSlot={<StatusBadge label={activeAssignment.paymentLabel} tone="primary" pill />}
      />

      <RefreshableScrollView refreshing={refreshing} onRefresh={onRefresh} isLoading={isLoading}
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          <View style={styles.customerTopRow}>
            <View>
              <Text style={[typography.labelSm, styles.primaryText]}>DELIVER TO</Text>
              <Text style={[typography.titleLg, styles.onSurfaceText]}>
                {activeAssignment.dropCustomerName}
              </Text>
              <Text style={[typography.bodySm, typography.tabular, styles.mutedText]}>
                {activeAssignment.dropCustomerPhone}
              </Text>
            </View>
            <StatusBadge label={`${activeAssignment.totalDistanceKm} km`} tone="neutral" pill />
          </View>

          <View style={styles.addressBox}>
            <Text style={[typography.labelMd, styles.onSurfaceText]}>
              {activeAssignment.dropTitle}
            </Text>
            <Text style={[typography.bodySm, styles.mutedText]}>
              {activeAssignment.dropAddressLine}
            </Text>
          </View>

          <View style={styles.noteBox}>
            <AppIcon name="chat" size={18} color={palette.onAccentContainer} />
            <Text style={[typography.bodySm, styles.noteText]}>
              {activeAssignment.dropNote}
            </Text>
          </View>

          <View style={styles.quickActions}>
            <ActionButton
              label="Call"
              icon="call"
              variant="soft"
              compact
              onPress={() =>
                Linking.openURL(`tel:${activeAssignment.dropCustomerPhone}`).catch(() => {})
              }
              style={styles.flexBtn}
            />
            <ActionButton
              label="Navigate"
              icon="navigation"
              variant="neutral"
              compact
              onPress={() => router.push('/(delivery)/active-map')}
              style={styles.flexBtn}
            />
            <ActionButton
              label="Support"
              icon="support_agent"
              variant="neutral"
              compact
              onPress={() => Linking.openURL('tel:+918041200100').catch(() => {})}
              style={styles.flexBtn}
            />
          </View>
        </View>

        <View style={allHandoverVerified ? styles.verifiedCard : styles.pendingVerifyCard}>
          <View style={styles.verifiedHeader}>
            <View style={styles.verifiedLeft}>
              <AppIcon
                name={allHandoverVerified ? 'verified' : 'qr_code_scanner'}
                size={22}
                color={allHandoverVerified ? palette.primary : palette.accent}
                filled={allHandoverVerified}
              />
              <Text style={[typography.titleMd, styles.onSurfaceText]}>
                {allHandoverVerified ? 'Handover QR Verified' : 'Handover Verification Needed'}
              </Text>
            </View>
            <StatusBadge
              label={allHandoverVerified ? 'Verified' : 'Pending'}
              tone={allHandoverVerified ? 'soft' : 'accent'}
              pill
            />
          </View>

          <View style={styles.summaryGrid}>
            <View style={styles.summaryCol}>
              <Text style={[typography.labelSm, styles.mutedText]}>ORDER ID</Text>
              <Text style={[typography.monoMd, styles.onSurfaceText]}>
                {activeAssignment.orderNumber}
              </Text>
            </View>
            <View style={styles.summaryCol}>
              <Text style={[typography.labelSm, styles.mutedText]}>HANDOVER PACKAGES</Text>
              <Text
                style={[
                  typography.labelMd,
                  typography.tabular,
                  allHandoverVerified ? styles.primaryText : styles.onSurfaceText,
                ]}
              >
                {verifiedHandoverCount} / {activeAssignment.packages.length} Verified
              </Text>
            </View>
          </View>

          <Text style={[typography.bodySm, styles.mutedText]}>
            {allHandoverVerified
              ? `All packages from ${activeAssignment.pickupShopName} have been verified at customer handover. Tap below to complete delivery.`
              : 'Ask the customer to open My Orders -> Show Handover QR and scan or enter their signed handover token below.'}
          </Text>

          {!appEnv.useMockData && !allHandoverVerified ? (
            <>
              {isLiveScannerOpen ? (
                <PickupQrScannerCard
                  isLiveScannerOpen={isLiveScannerOpen}
                  cameraGranted={Boolean(cameraPermission?.granted)}
                  pendingPackage={nextPendingHandoverPackage}
                  onBarcodeScanned={(scannedCode) => {
                    setIsLiveScannerOpen(false);
                    void handleVerifyHandoverQr(scannedCode);
                  }}
                />
              ) : null}

              <View style={styles.handoverTokenField}>
                <Text style={[typography.labelSm, styles.mutedText]}>
                  CUSTOMER HANDOVER QR TOKEN OR PACKAGE CODE
                </Text>
                <TextInput
                  value={handoverQrToken}
                  onChangeText={setHandoverQrToken}
                  placeholder="Enter ABQR1 token or PKG-... code"
                  placeholderTextColor={palette.onSurfaceVariant}
                  autoCapitalize="none"
                  autoCorrect={false}
                  style={[typography.monoMd, styles.handoverTokenInput]}
                />
                <View style={styles.quickActions}>
                  <ActionButton
                    label={isLiveScannerOpen ? 'Close Camera' : 'Scan QR'}
                    icon="qr_code_scanner"
                    variant="soft"
                    compact
                    onPress={() => {
                      void handleToggleHandoverCamera();
                    }}
                    style={styles.flexBtn}
                  />
                  <ActionButton
                    label={isVerifyingQr ? 'Verifying...' : 'Verify Handover QR'}
                    variant="primary"
                    compact
                    loading={isVerifyingQr}
                    onPress={() => {
                      void handleVerifyHandoverQr(handoverQrToken);
                    }}
                    style={styles.flexBtn}
                  />
                </View>
              </View>
            </>
          ) : null}

          {handoverError ? (
            <Text style={[typography.bodySm, styles.errorText]}>{handoverError}</Text>
          ) : null}
        </View>
      </RefreshableScrollView>

      <StickyFooterBar style={styles.stickyFooterOverride}>
        <ActionButton
          label={`Mark as Delivered • Earn ${formatRupees(activeAssignment.payoutAmount)}`}
          icon="check_circle"
          loading={isCompleting}
          onPress={() => {
            void handleCompleteDelivery();
          }}
        />
      </StickyFooterBar>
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
  card: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    gap: spacing.gutterMd,
    ...cardElevation,
  },
  customerTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  primaryText: {
    color: palette.primary,
  },
  onSurfaceText: {
    color: palette.onSurface,
  },
  mutedText: {
    color: palette.onSurfaceVariant,
  },
  addressBox: {
    backgroundColor: palette.surfaceContainerLow,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.md,
    padding: spacing.gutterSm,
    gap: 4,
  },
  noteBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.gutterSm,
    backgroundColor: palette.accentContainer,
    borderRadius: radii.md,
    padding: spacing.gutterSm,
  },
  noteText: {
    flex: 1,
    color: palette.onAccentContainer,
  },
  quickActions: {
    flexDirection: 'row',
    gap: spacing.gutterSm,
  },
  flexBtn: {
    flex: 1,
  },
  verifiedCard: {
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.primary,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    gap: spacing.gutterMd,
  },
  pendingVerifyCard: {
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.accent,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    gap: spacing.gutterMd,
  },
  verifiedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  verifiedLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
  },
  summaryGrid: {
    flexDirection: 'row',
    gap: spacing.gutterSm,
    backgroundColor: palette.surfaceContainerLow,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.md,
    padding: spacing.gutterSm,
  },
  summaryCol: {
    flex: 1,
    gap: 2,
  },
  stickyFooterOverride: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'stretch',
  },
  handoverTokenField: {
    gap: 6,
  },
  handoverTokenInput: {
    backgroundColor: palette.background,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.md,
    paddingHorizontal: spacing.gutterSm,
    paddingVertical: 10,
    color: palette.onSurface,
  },
  errorText: {
    color: palette.error,
  },
});
