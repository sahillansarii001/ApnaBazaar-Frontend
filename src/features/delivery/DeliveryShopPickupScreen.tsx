import { CameraView, useCameraPermissions } from 'expo-camera';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ActionButton } from '@/components/ActionButton';
import { AppIcon } from '@/components/AppIcon';
import { ContextualHeader } from '@/components/ScreenHeader';
import { StatusBadge } from '@/components/StatusBadge';
import { stitchImages } from '@/constants/stitchImages';
import { useDeliveryStore } from '@/store/deliveryStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';

export function DeliveryShopPickupScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const assignments = useDeliveryStore((state) => state.assignments);
  const verifyPackageByCode = useDeliveryStore((state) => state.verifyPackageByCode);
  const activeJob = assignments.find((job) => job.status === 'active') ?? assignments[0];

  const [permission, requestPermission] = useCameraPermissions();
  const [liveScannerOpen, setLiveScannerOpen] = useState(false);

  const verifiedCount = activeJob.packages.filter((pkg) => pkg.verified).length;
  const totalCount = activeJob.packages.length;
  const pendingPkg = activeJob.packages.find((pkg) => !pkg.verified);

  const handleScanAction = async () => {
    if (Platform.OS !== 'web' && permission?.granted) {
      setLiveScannerOpen((prev) => !prev);
      return;
    }
    if (Platform.OS !== 'web' && !permission?.granted) {
      const result = await requestPermission();
      if (result.granted) {
        setLiveScannerOpen(true);
        return;
      }
    }
    verifyPackageByCode(activeJob.id);
  };

  return (
    <View style={styles.screen}>
      <ContextualHeader
        title="Shop Pickup"
        subtitle={activeJob.orderNumber}
        monoSubtitle
        onBack={() => router.back()}
        rightSlot={
          <StatusBadge
            label={`${verifiedCount} of ${totalCount} Scanned`}
            tone="primary"
            pill
          />
        }
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Shop Card */}
        <View style={styles.shopCard}>
          <View style={styles.shopLeft}>
            <Image
              source={stitchImages.sharmaGrocery}
              style={styles.shopThumb}
              contentFit="cover"
            />
            <View style={styles.shopMeta}>
              <Text style={[typography.titleMd, styles.onSurfaceText]}>
                {activeJob.pickupShopName}
              </Text>
              <Text style={[typography.bodySm, styles.mutedText]} numberOfLines={1}>
                12th Main Rd, HAL 2nd Stage
              </Text>
            </View>
          </View>
          <Pressable
            onPress={() => Linking.openURL('tel:+919845122334').catch(() => {})}
            accessibilityLabel={`Call ${activeJob.pickupShopName}`}
            style={styles.callCircle}
          >
            <AppIcon name="call" size={20} color={palette.primary} />
          </Pressable>
        </View>

        {/* QR Scanner Frame */}
        <View style={styles.scannerCard}>
          <View style={styles.scannerHeader}>
            <Text style={[typography.labelMd, styles.onPrimaryText]}>
              Scan Package QR Code
            </Text>
            <View style={styles.camPill}>
              <Text style={[typography.labelSm, styles.onPrimaryText]}>
                {liveScannerOpen ? 'Live Camera' : 'Camera Active'}
              </Text>
            </View>
          </View>

          <View style={styles.viewfinder}>
            {liveScannerOpen && Platform.OS !== 'web' && permission?.granted ? (
              <CameraView
                style={StyleSheet.absoluteFill}
                barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
                onBarcodeScanned={({ data }) => {
                  verifyPackageByCode(activeJob.id, data);
                  setLiveScannerOpen(false);
                }}
              />
            ) : (
              <>
                <AppIcon name="qr_code_2" size={56} color={palette.primaryContainer} />
                <Text style={[typography.monoMd, styles.qrCodeText]}>
                  {pendingPkg?.code ?? 'ALL VERIFIED'}
                </Text>
              </>
            )}
          </View>

          <Text style={[typography.bodySm, styles.scannerHint]}>
            Align the QR sticker on the grocery bag inside the frame
          </Text>
        </View>

        {/* Package Verification List */}
        <View style={styles.section}>
          <Text style={[typography.titleMd, styles.onSurfaceText]}>
            Package Verification ({totalCount})
          </Text>
          {activeJob.packages.map((pkg) => (
            <Pressable
              key={pkg.id}
              onPress={() => {
                if (!pkg.verified) verifyPackageByCode(activeJob.id, pkg.code);
              }}
              style={[
                styles.packageCard,
                pkg.verified && styles.packageCardVerified,
              ]}
            >
              <View
                style={[
                  styles.pkgIconBox,
                  {
                    backgroundColor: pkg.verified
                      ? palette.primaryContainer
                      : palette.accentContainer,
                  },
                ]}
              >
                <AppIcon
                  name={pkg.verified ? 'check_circle' : 'qr_code_scanner'}
                  size={22}
                  color={pkg.verified ? palette.onPrimaryContainer : palette.onAccentContainer}
                />
              </View>
              <View style={styles.pkgMeta}>
                <View style={styles.pkgCodeRow}>
                  <Text style={[typography.monoMd, styles.onSurfaceText]}>{pkg.code}</Text>
                  <StatusBadge
                    label={pkg.verified ? 'Verified' : 'Scan Pending'}
                    tone={pkg.verified ? 'soft' : 'accent'}
                    pill
                  />
                </View>
                <Text style={[typography.bodySm, styles.mutedText]}>{pkg.description}</Text>
              </View>
            </Pressable>
          ))}
        </View>

        {/* Pickup Instructions */}
        <View style={styles.infoBox}>
          <AppIcon name="info" size={20} color={palette.primary} />
          <View style={styles.infoTextCol}>
            <Text style={[typography.labelMd, styles.onSurfaceText]}>Pickup Instructions</Text>
            <Text style={[typography.bodySm, styles.mutedText]}>
              Collect sealed bags from counter 2. Confirm both QR labels before leaving the shop.
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Sticky Bottom Action Bar */}
      <View
        style={[
          styles.stickyFooter,
          { paddingBottom: Math.max(insets.bottom, spacing.gutterMd) },
        ]}
      >
        <ActionButton
          label={pendingPkg ? 'Scan Package QR' : 'All Scanned'}
          icon="qr_code_scanner"
          variant="soft"
          onPress={handleScanAction}
          disabled={!pendingPkg}
          style={styles.flexBtn}
        />
        <ActionButton
          label="Mark Picked Up"
          onPress={() => {
            if (pendingPkg) {
              verifyPackageByCode(activeJob.id);
            }
            router.push('/(delivery)/customer-delivery');
          }}
          style={styles.flexBtn}
        />
      </View>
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
  shopLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterMd,
    flex: 1,
    minWidth: 0,
  },
  shopThumb: {
    width: 48,
    height: 48,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
  },
  shopMeta: {
    flex: 1,
    minWidth: 0,
  },
  callCircle: {
    width: 40,
    height: 40,
    borderRadius: radii.full,
    backgroundColor: palette.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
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
  camPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radii.full,
    backgroundColor: palette.primary,
  },
  viewfinder: {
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
  qrCodeText: {
    color: palette.primaryContainer,
  },
  scannerHint: {
    color: palette.outlineVariant,
    textAlign: 'center',
  },
  section: {
    gap: spacing.gutterSm,
  },
  packageCard: {
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterMd,
  },
  packageCardVerified: {
    borderColor: palette.primary,
  },
  pkgIconBox: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pkgMeta: {
    flex: 1,
    gap: 2,
  },
  pkgCodeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
  },
  infoBox: {
    backgroundColor: palette.surfaceContainerLow,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.gutterSm,
  },
  infoTextCol: {
    flex: 1,
    gap: 2,
  },
  onSurfaceText: {
    color: palette.onSurface,
  },
  mutedText: {
    color: palette.onSurfaceVariant,
  },
  onPrimaryText: {
    color: palette.onPrimary,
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
});
