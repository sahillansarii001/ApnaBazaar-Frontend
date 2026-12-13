import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { ActionButton } from '@/components/ActionButton';
import { AppIcon } from '@/components/AppIcon';
import { ContextualHeader } from '@/components/ScreenHeader';
import { StatusBadge } from '@/components/StatusBadge';
import { stitchImages } from '@/constants/stitchImages';
import { useDeliveryStore } from '@/store/deliveryStore';
import { palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import { formatRupees } from '@/utils/formatters';

export function DeliveryActiveMapScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const assignments = useDeliveryStore((state) => state.assignments);
  const activeJob = assignments.find((job) => job.status === 'active') ?? assignments[0];
  const [recentered, setRecentered] = useState(false);

  return (
    <View style={styles.screen}>
      <ContextualHeader
        title={`${activeJob.orderNumber} • Pickup`}
        subtitle={`En route to ${activeJob.pickupShopName}`}
        monoSubtitle
        onBack={() => router.back()}
        rightSlot={
          <View style={styles.etaCol}>
            <Text style={[typography.titleMd, typography.tabular, styles.primaryText]}>
              4 mins
            </Text>
            <Text style={[typography.bodySm, typography.tabular, styles.mutedText]}>
              {activeJob.pickupDistanceText}
            </Text>
          </View>
        }
      />

      {/* Full-Screen Map Canvas */}
      <View style={styles.mapCanvas}>
        <Image
          source={stitchImages.indiranagarRouteMap}
          style={styles.mapBg}
          contentFit="cover"
        />

        {/* Route SVG Overlay */}
        <Svg
          viewBox="0 0 390 460"
          style={StyleSheet.absoluteFill}
          pointerEvents="none"
        >
          <Path
            d="M 88 345 L 152 275 L 210 215 L 295 110"
            fill="none"
            stroke="#176B45"
            strokeWidth={5}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="10 6"
          />
          <Path
            d="M 88 345 L 152 275 L 195 230"
            fill="none"
            stroke="#176B45"
            strokeWidth={6}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>

        {/* Floating Turn-by-Turn Banner */}
        <View style={styles.turnBanner}>
          <View style={styles.turnLeft}>
            <AppIcon name="turn_right" size={22} color={palette.onPrimary} />
            <View style={styles.turnText}>
              <Text style={[typography.titleMd, styles.onPrimaryText]} numberOfLines={1}>
                Turn right onto 12th Main Rd
              </Text>
              <Text style={[typography.bodySm, typography.tabular, styles.primaryContainerText]}>
                In 240 m • HAL 2nd Stage{recentered ? ' • Centered' : ''}
              </Text>
            </View>
          </View>
          <Text style={[typography.labelMd, typography.tabular, styles.primaryContainerText]}>
            0.8 km
          </Text>
        </View>

        {/* Customer Destination Marker */}
        <View style={styles.dropMarker}>
          <View style={styles.dropMarkerPill}>
            <AppIcon name="location_on" size={14} color={palette.onAccent} />
            <Text style={[typography.labelSm, styles.onAccentText]}>Sahil (Drop)</Text>
          </View>
        </View>

        {/* Pickup Shop Marker */}
        <View style={styles.shopMarker}>
          <View style={styles.shopMarkerPill}>
            <AppIcon name="storefront" size={14} color={palette.primary} />
            <Text style={[typography.labelSm, styles.primaryText]}>
              {activeJob.pickupShopName}
            </Text>
          </View>
        </View>

        {/* Partner Current Location Marker */}
        <View style={styles.partnerMarker}>
          <View style={styles.partnerCircle}>
            <AppIcon name="two_wheeler" size={20} color={palette.onPrimary} />
          </View>
          <View style={styles.youPill}>
            <Text style={[typography.labelSm, styles.onSurfaceText]}>You</Text>
          </View>
        </View>

        {/* Floating Recenter Button */}
        <Pressable
          onPress={() => setRecentered((v) => !v)}
          accessibilityLabel="Recenter map"
          style={styles.recenterBtn}
        >
          <AppIcon name="my_location" size={22} color={palette.primary} />
        </Pressable>
      </View>

      {/* Bottom Delivery Info Panel */}
      <View
        style={[
          styles.bottomPanel,
          { paddingBottom: Math.max(insets.bottom, 18) },
        ]}
      >
        <View style={styles.dragHandle} />

        <View style={styles.panelHeader}>
          <View style={styles.panelTitleCol}>
            <Text style={[typography.labelSm, styles.primaryText]}>
              STEP 1 OF 2 • SHOP PICKUP
            </Text>
            <Text style={[typography.titleLg, styles.onSurfaceText]}>
              {activeJob.pickupShopName}
            </Text>
            <Text style={[typography.bodySm, styles.mutedText]}>
              {activeJob.pickupAddressLine}
            </Text>
          </View>
          <View style={styles.panelRight}>
            <StatusBadge
              label={`${activeJob.packages.length} pkgs`}
              tone="neutral"
              pill
            />
            <Text style={[typography.labelMd, typography.tabular, styles.primaryText]}>
              Earn {formatRupees(activeJob.payoutAmount)}
            </Text>
          </View>
        </View>

        <View style={styles.nextStopBox}>
          <View style={styles.nextStopLeft}>
            <AppIcon name="flag" size={18} color={palette.onSurfaceVariant} />
            <Text style={[typography.bodySm, styles.mutedText]} numberOfLines={1}>
              Next: {activeJob.dropCustomerName} • Flat 402, Green Park (2.0 km)
            </Text>
          </View>
          <Text style={[typography.labelSm, styles.onSurfaceText]}>
            {activeJob.paymentLabel}
          </Text>
        </View>

        <View style={styles.quickActions}>
          <ActionButton
            label="Contact"
            icon="call"
            variant="neutral"
            compact
            onPress={() => Linking.openURL(`tel:${activeJob.dropCustomerPhone}`).catch(() => {})}
            style={styles.flexBtn}
          />
          <ActionButton
            label="Order Info"
            icon="receipt_long"
            variant="neutral"
            compact
            onPress={() => router.push('/(delivery)/shop-pickup')}
            style={styles.flexBtn}
          />
          <ActionButton
            label="Arrived"
            icon="qr_code_scanner"
            compact
            onPress={() => router.push('/(delivery)/shop-pickup')}
            style={styles.flexBtn}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.background,
  },
  etaCol: {
    alignItems: 'flex-end',
  },
  primaryText: {
    color: palette.primary,
  },
  mutedText: {
    color: palette.onSurfaceVariant,
  },
  onSurfaceText: {
    color: palette.onSurface,
  },
  onPrimaryText: {
    color: palette.onPrimary,
  },
  onAccentText: {
    color: palette.onAccent,
  },
  primaryContainerText: {
    color: palette.primaryContainer,
  },
  mapCanvas: {
    flex: 1,
    minHeight: 360,
    backgroundColor: palette.surfaceContainer,
    position: 'relative',
    overflow: 'hidden',
  },
  mapBg: {
    width: '100%',
    height: '100%',
  },
  turnBanner: {
    position: 'absolute',
    top: 12,
    left: 16,
    right: 16,
    backgroundColor: palette.primary,
    borderRadius: radii.lg,
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  turnLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
    flex: 1,
    minWidth: 0,
  },
  turnText: {
    flex: 1,
    minWidth: 0,
  },
  dropMarker: {
    position: 'absolute',
    right: 28,
    top: '20%',
  },
  dropMarkerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.full,
    backgroundColor: palette.accent,
  },
  shopMarker: {
    position: 'absolute',
    left: '40%',
    top: '44%',
  },
  shopMarkerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.full,
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.primary,
  },
  partnerMarker: {
    position: 'absolute',
    left: '16%',
    top: '72%',
    alignItems: 'center',
  },
  partnerCircle: {
    width: 40,
    height: 40,
    borderRadius: radii.full,
    backgroundColor: palette.primary,
    borderWidth: 2,
    borderColor: palette.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  youPill: {
    marginTop: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radii.full,
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
  },
  recenterBtn: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    width: 44,
    height: 44,
    borderRadius: radii.full,
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomPanel: {
    backgroundColor: palette.surface,
    borderTopWidth: 1,
    borderTopColor: palette.outlineVariant,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    paddingHorizontal: spacing.pageMargin,
    paddingTop: 12,
    gap: spacing.gutterMd,
  },
  dragHandle: {
    width: 40,
    height: 4,
    borderRadius: radii.full,
    backgroundColor: palette.outlineVariant,
    alignSelf: 'center',
  },
  panelHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  panelTitleCol: {
    flex: 1,
    gap: 2,
  },
  panelRight: {
    alignItems: 'flex-end',
    gap: 4,
  },
  nextStopBox: {
    backgroundColor: palette.surfaceContainerLow,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.md,
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  nextStopLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
    flex: 1,
    minWidth: 0,
  },
  quickActions: {
    flexDirection: 'row',
    gap: spacing.gutterSm,
  },
  flexBtn: {
    flex: 1,
  },
});
