import { useCameraPermissions } from 'expo-camera';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ActionButton } from '@/components/buttons/ActionButton';
import { AppIcon } from '@/components/common/AppIcon';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ContextualHeader } from '@/components/navigation/ContextualHeader';
import { StickyFooterBar } from '@/components/navigation/StickyFooterBar';
import { stitchImages } from '@/constants/stitchImages';
import { PickupPackageChecklist } from '@/features/delivery/components/PickupPackageChecklist';
import { PickupQrScannerCard } from '@/features/delivery/components/PickupQrScannerCard';
import { useDeliveryStore } from '@/store/deliveryStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';

export function DeliveryShopPickupScreen() {
  const router = useRouter();
  const assignments = useDeliveryStore((state) => state.assignments);
  const verifyPackageByCode = useDeliveryStore((state) => state.verifyPackageByCode);
  const activeAssignment =
    assignments.find((assignment) => assignment.status === 'active') ?? assignments[0];

  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [isLiveScannerOpen, setIsLiveScannerOpen] = useState(false);

  const verifiedPackageCount = activeAssignment.packages.filter(
    (packageItem) => packageItem.verified
  ).length;
  const nextPendingPackage = activeAssignment.packages.find(
    (packageItem) => !packageItem.verified
  );

  const handleScanPackagePress = async () => {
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
    verifyPackageByCode(activeAssignment.id);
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

      <ScrollView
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
                12th Main Rd, HAL 2nd Stage
              </Text>
            </View>
          </View>
          <Pressable
            onPress={() => Linking.openURL('tel:+919845122334').catch(() => {})}
            accessibilityLabel={`Call ${activeAssignment.pickupShopName}`}
            style={styles.callShopButton}
          >
            <AppIcon name="call" size={20} color={palette.primary} />
          </Pressable>
        </View>

        <PickupQrScannerCard
          isLiveScannerOpen={isLiveScannerOpen}
          cameraGranted={Boolean(cameraPermission?.granted)}
          pendingPackage={nextPendingPackage}
          onBarcodeScanned={(scannedCode) => {
            verifyPackageByCode(activeAssignment.id, scannedCode);
            setIsLiveScannerOpen(false);
          }}
        />

        <PickupPackageChecklist
          packages={activeAssignment.packages}
          onVerifyPackageCode={(packageCode) =>
            verifyPackageByCode(activeAssignment.id, packageCode)
          }
        />

        <View style={styles.instructionsCard}>
          <AppIcon name="info" size={20} color={palette.primary} />
          <View style={styles.instructionsCopy}>
            <Text style={[typography.labelMd, styles.onSurfaceText]}>Pickup Instructions</Text>
            <Text style={[typography.bodySm, styles.mutedText]}>
              Collect sealed bags from counter 2. Confirm both QR labels before leaving the shop.
            </Text>
          </View>
        </View>
      </ScrollView>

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
          label="Mark Picked Up"
          onPress={() => {
            if (nextPendingPackage) {
              verifyPackageByCode(activeAssignment.id);
            }
            router.push('/(delivery)/customer-delivery');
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
});
