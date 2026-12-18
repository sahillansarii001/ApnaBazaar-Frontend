import { CameraView } from 'expo-camera';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { AppIcon } from '@/components/common/AppIcon';
import { palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { DeliveryPackageItem } from '@/types/domain';

interface PickupQrScannerCardProps {
  isLiveScannerOpen: boolean;
  cameraGranted: boolean;
  pendingPackage?: DeliveryPackageItem;
  onBarcodeScanned: (code: string) => void;
}

export function PickupQrScannerCard({
  isLiveScannerOpen,
  cameraGranted,
  pendingPackage,
  onBarcodeScanned,
}: PickupQrScannerCardProps) {
  return (
    <View style={styles.scannerCard}>
      <View style={styles.scannerHeader}>
        <Text style={[typography.labelMd, styles.onPrimaryText]}>Scan Package QR Code</Text>
        <View style={styles.cameraStatusPill}>
          <Text style={[typography.labelSm, styles.onPrimaryText]}>
            {isLiveScannerOpen
              ? 'Live Camera'
              : Platform.OS === 'web'
                ? 'Manual Entry'
                : cameraGranted
                  ? 'Camera Ready'
                  : 'Camera Off'}
          </Text>
        </View>
      </View>

      <View style={styles.viewfinderFrame}>
        {isLiveScannerOpen && Platform.OS !== 'web' && cameraGranted ? (
          <CameraView
            style={StyleSheet.absoluteFill}
            barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
            onBarcodeScanned={({ data }) => onBarcodeScanned(data)}
          />
        ) : (
          <>
            <AppIcon name="qr_code_2" size={56} color={palette.primaryContainer} />
            <Text style={[typography.monoMd, styles.pendingCodeText]}>
              {pendingPackage?.code ?? 'ALL VERIFIED'}
            </Text>
          </>
        )}
      </View>

      <Text style={[typography.bodySm, styles.scannerHint]}>
        {Platform.OS === 'web'
          ? 'Enter the package code or signed QR token below.'
          : 'Align the QR sticker on the grocery bag inside the frame.'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  scannerCard: {
    backgroundColor: palette.onSurface,
    borderRadius: radii.xl,
    padding: spacing.gutterLg,
    alignItems: 'center',
    gap: spacing.gutterMd,
  },
  scannerHeader: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cameraStatusPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.full,
    backgroundColor: palette.primary,
  },
  viewfinderFrame: {
    width: 192,
    height: 192,
    borderRadius: radii.lg,
    borderWidth: 2,
    borderColor: palette.secondary,
    backgroundColor: palette.onBackground,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    overflow: 'hidden',
  },
  pendingCodeText: {
    color: palette.primaryContainer,
  },
  scannerHint: {
    color: palette.outlineVariant,
    textAlign: 'center',
  },
  onPrimaryText: {
    color: palette.onPrimary,
  },
});
