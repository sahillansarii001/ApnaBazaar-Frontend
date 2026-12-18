import { useCameraPermissions } from 'expo-camera';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { ActionButton } from '@/components/buttons/ActionButton';
import { AppIcon } from '@/components/common/AppIcon';
import { EmptyState } from '@/components/common/EmptyState';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ContextualHeader } from '@/components/navigation/ContextualHeader';
import { StickyFooterBar } from '@/components/navigation/StickyFooterBar';
import { appEnv } from '@/constants/env';
import { stitchImages } from '@/constants/stitchImages';
import { PickupPackageChecklist } from '@/features/delivery/components/PickupPackageChecklist';
import { PickupQrScannerCard } from '@/features/delivery/components/PickupQrScannerCard';
import { useDeliveryStore } from '@/store/deliveryStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import { RefreshableScrollView } from '@/components/common/RefreshableScrollView';
import { useWorkspaceRefresh } from '@/hooks/useWorkspaceRefresh';

export function DeliveryShopPickupScreen() {
  const { refreshing, onRefresh, isLoading } = useWorkspaceRefresh();

  const router = useRouter();
  const assignments = useDeliveryStore((state) => state.assignments);
  const verifyPackageByCode = useDeliveryStore((state) => state.verifyPackageByCode);
  const verifyPackageQrToken = useDeliveryStore((state) => state.verifyPackageQrToken);
  const markOutForDelivery = useDeliveryStore((state) => state.markOutForDelivery);
  const activeAssignment =
    assignments.find((assignment) => assignment.status === 'active') ?? assignments[0];

  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [isLiveScannerOpen, setIsLiveScannerOpen] = useState(false);
  const [manualQrInput, setManualQrInput] = useState('');
  const [isManualEntryVisible, setIsManualEntryVisible] = useState(false);
  const [isVerifyingQr, setIsVerifyingQr] = useState(false);
  const [isMarkingOutForDelivery, setIsMarkingOutForDelivery] = useState(false);
  const [qrError, setQrError] = useState<string | null>(null);

  if (!activeAssignment) {
    return (
      <View style={styles.screenContainer}>
        <ContextualHeader title="Shop Pickup" onBack={() => router.back()} />
        <EmptyState
          icon="qr_code_scanner"
          title="No active pickup task"
          description="Accept an active order from your requests queue before scanning packages."
          actionLabel="View Requests"
          onActionPress={() => router.replace('/(delivery)/requests')}
        />
      </View>
    );
  }

  const verifiedPackageCount = activeAssignment.packages.filter(
    (packageItem) => packageItem.verified
  ).length;
  const nextPendingPackage = activeAssignment.packages.find(
    (packageItem) => !packageItem.verified
  );

  const handleVerifyScannedQrToken = async (rawToken: string) => {
    const tokenValue = rawToken.trim();
    if (!tokenValue) {
      setQrError('Scan or enter a valid package QR token or package code.');
      return;
    }
    setQrError(null);
    if (appEnv.useMockData) {
      verifyPackageByCode(activeAssignment.id, tokenValue);
      return;
    }

    setIsVerifyingQr(true);
    try {
      const verifiedCode = await verifyPackageQrToken(
        activeAssignment.id,
        tokenValue,
        'PICKUP'
      );
      if (!verifiedCode) {
        setQrError('QR token or package code could not be verified for this package.');
      } else {
        setManualQrInput('');
        setIsManualEntryVisible(false);
      }
    } catch (error) {
      setQrError(
        error instanceof Error ? error.message : 'Package QR verification failed.'
      );
    } finally {
      setIsVerifyingQr(false);
    }
  };

  const handleScanPackagePress = async () => {
    setQrError(null);
    if (Platform.OS !== 'web' && cameraPermission?.granted) {
      setIsLiveScannerOpen((wasOpen) => !wasOpen);
      return;
    }
    if (Platform.OS !== 'web' && !cameraPermission?.granted) {
      const permissionResult = await requestCameraPermission();
      if (permissionResult.granted) {
        setIsLiveScannerOpen(true);
        return;
      }
    }
    if (appEnv.useMockData) {
      verifyPackageByCode(activeAssignment.id);
      return;
    }
    setIsManualEntryVisible((wasOpen) => !wasOpen);
  };


  return (
    <View style={styles.screenContainer}>
      <ContextualHeader
        title="Shop Pickup"
        subtitle={activeAssignment.orderNumber}
        monoSubtitle
        onBack={() => router.back()}
        rightSlot={
          <StatusBadge
            label={`${verifiedPackageCount} of ${activeAssignment.packages.length} Scanned`}
            tone="primary"
            pill
          />
        }
      />

      <RefreshableScrollView refreshing={refreshing} onRefresh={onRefresh} isLoading={isLoading}
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.shopCard}>
          <View style={styles.shopIdentity}>
            <Image
              source={stitchImages.sharmaGrocery}
              style={styles.shopThumbnail}
              contentFit="cover"
            />
            <View style={styles.shopMetadata}>
              <Text style={[typography.titleMd, styles.onSurfaceText]}>
                {activeAssignment.pickupShopName}
              </Text>
              <Text style={[typography.bodySm, styles.mutedText]} numberOfLines={1}>
                {activeAssignment.pickupAddressLine}
              </Text>
            </View>
          </View>
          {activeAssignment.pickupShopPhone ? (
            <Pressable
              onPress={() =>
                Linking.openURL(`tel:${activeAssignment.pickupShopPhone}`).catch(() => {})
              }
              accessibilityLabel={`Call ${activeAssignment.pickupShopName}`}
              style={styles.callShopButton}
            >
              <AppIcon name="call" size={20} color={palette.primary} />
            </Pressable>
          ) : null}
        </View>

        <PickupQrScannerCard
          isLiveScannerOpen={isLiveScannerOpen}
          cameraGranted={Boolean(cameraPermission?.granted)}
          pendingPackage={nextPendingPackage}
          onBarcodeScanned={(scannedCode) => {
            setIsLiveScannerOpen(false);
            void handleVerifyScannedQrToken(scannedCode);
          }}
        />

        {isManualEntryVisible || !appEnv.useMockData ? (
          <View style={styles.qrTokenBox}>
            <Text style={[typography.labelMd, styles.onSurfaceText]}>
              Verify Signed Pickup QR Token or Package Code
            </Text>
            <View style={styles.qrTokenInputRow}>
              <TextInput
                value={manualQrInput}
                onChangeText={setManualQrInput}
                placeholder="Enter PKG-... code or ABQR1 token"
                placeholderTextColor={palette.onSurfaceVariant}
                autoCapitalize="none"
                autoCorrect={false}
                style={[typography.monoMd, styles.qrTokenInput]}
              />
              <ActionButton
                label="Verify"
                compact
                loading={isVerifyingQr}
                onPress={() => {
                  void handleVerifyScannedQrToken(manualQrInput);
                }}
              />
            </View>
            {qrError ? <Text style={[typography.bodySm, styles.errorText]}>{qrError}</Text> : null}
          </View>
        ) : null}

        <PickupPackageChecklist
          packages={activeAssignment.packages}
          onVerifyPackageCode={(packageCode) => {
            if (appEnv.useMockData) {
              verifyPackageByCode(activeAssignment.id, packageCode);
              return;
            }
            setManualQrInput(packageCode);
            void handleVerifyScannedQrToken(packageCode);
          }}
        />

        <View style={styles.instructionsCard}>
          <AppIcon name="info" size={20} color={palette.primary} />
          <View style={styles.instructionsCopy}>
            <Text style={[typography.labelMd, styles.onSurfaceText]}>Pickup Instructions</Text>
            <Text style={[typography.bodySm, styles.mutedText]}>
              Collect sealed bags from the counter. Confirm each package QR label before leaving the shop.
            </Text>
          </View>
        </View>
      </RefreshableScrollView>

      <StickyFooterBar style={styles.footerRow}>
        <ActionButton
          label={nextPendingPackage ? 'Scan Package QR' : 'All Scanned'}
          icon="qr_code_scanner"
          variant="soft"
          onPress={handleScanPackagePress}
          disabled={!nextPendingPackage}
          style={styles.flexActionButton}
        />
        <ActionButton
          label={isMarkingOutForDelivery ? 'Starting Delivery...' : 'Mark Picked Up'}
          loading={isMarkingOutForDelivery}
          onPress={() => {
            if (nextPendingPackage) {
              if (appEnv.useMockData) {
                verifyPackageByCode(activeAssignment.id);
              } else {
                setQrError('Scan and verify every pending package QR token before pickup.');
                return;
              }
            }
            setQrError(null);
            setIsMarkingOutForDelivery(true);
            void markOutForDelivery(activeAssignment.id)
              .then((started) => {
                if (started) {
                  router.push('/(delivery)/customer-delivery');
                }
              })
              .finally(() => setIsMarkingOutForDelivery(false));
          }}
          style={styles.flexActionButton}
        />
      </StickyFooterBar>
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
  shopCard: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterMd,
    ...cardElevation,
  },
  shopIdentity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterMd,
    flex: 1,
    minWidth: 0,
  },
  shopThumbnail: {
    width: 48,
    height: 48,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
  },
  shopMetadata: {
    flex: 1,
    minWidth: 0,
  },
  callShopButton: {
    width: 40,
    height: 40,
    borderRadius: radii.full,
    backgroundColor: palette.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  instructionsCard: {
    backgroundColor: palette.surfaceContainerLow,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.gutterSm,
  },
  instructionsCopy: {
    flex: 1,
    gap: 2,
  },
  onSurfaceText: {
    color: palette.onSurface,
  },
  mutedText: {
    color: palette.onSurfaceVariant,
  },
  footerRow: {
    gap: spacing.gutterSm,
  },
  flexActionButton: {
    flex: 1,
  },
  qrTokenBox: {
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    gap: spacing.gutterSm,
  },
  qrTokenInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
  },
  qrTokenInput: {
    flex: 1,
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
