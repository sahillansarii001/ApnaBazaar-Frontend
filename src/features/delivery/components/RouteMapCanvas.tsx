import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { AppIcon } from '@/components/common/AppIcon';
import { stitchImages } from '@/constants/stitchImages';
import { palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';

interface RouteMapCanvasProps {
  pickupShopName: string;
  dropCustomerName: string;
  isOutForDelivery: boolean;
  distanceText: string;
  isRecentered: boolean;
  onToggleRecenter: () => void;
}

export function RouteMapCanvas({
  pickupShopName,
  dropCustomerName,
  isOutForDelivery,
  distanceText,
  isRecentered,
  onToggleRecenter,
}: RouteMapCanvasProps) {
  const dropLabel = `${dropCustomerName.split(' ')[0] || dropCustomerName} (Drop)`;
  return (
    <View style={styles.mapCanvas}>
      <Image
        source={stitchImages.indiranagarRouteMap}
        style={styles.mapBackgroundImage}
        contentFit="cover"
      />

      <Svg viewBox="0 0 390 460" style={StyleSheet.absoluteFill} pointerEvents="none">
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

      <View style={styles.turnBanner}>
        <View style={styles.turnLeft}>
          <AppIcon name="turn_right" size={22} color={palette.onPrimary} />
          <View style={styles.turnCopy}>
            <Text style={[typography.titleMd, styles.onPrimaryText]} numberOfLines={1}>
              {isOutForDelivery ? `Deliver to ${dropCustomerName}` : `Pick up from ${pickupShopName}`}
            </Text>
            <Text style={[typography.bodySm, typography.tabular, styles.primaryContainerText]}>
              Following the live route{isRecentered ? ' • Centered' : ''}
            </Text>
          </View>
        </View>
        <Text style={[typography.labelMd, typography.tabular, styles.primaryContainerText]}>
          {distanceText}
        </Text>
      </View>

      <View style={styles.dropMarker}>
        <View style={styles.dropMarkerPill}>
          <AppIcon name="location_on" size={14} color={palette.onAccent} />
          <Text style={[typography.labelSm, styles.onAccentText]}>{dropLabel}</Text>
        </View>
      </View>

      <View style={styles.shopMarker}>
        <View style={styles.shopMarkerPill}>
          <AppIcon name="storefront" size={14} color={palette.primary} />
          <Text style={[typography.labelSm, styles.primaryText]}>{pickupShopName}</Text>
        </View>
      </View>

      <View style={styles.partnerMarker}>
        <View style={styles.partnerCircle}>
          <AppIcon name="two_wheeler" size={20} color={palette.onPrimary} />
        </View>
        <View style={styles.youBadge}>
          <Text style={[typography.labelSm, styles.onSurfaceText]}>You</Text>
        </View>
      </View>

      <Pressable
        onPress={onToggleRecenter}
        accessibilityLabel="Recenter map"
        style={styles.recenterButton}
      >
        <AppIcon name="my_location" size={22} color={palette.primary} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  primaryText: {
    color: palette.primary,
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
    minHeight: 240,
    backgroundColor: palette.surfaceContainer,
    position: 'relative',
    overflow: 'hidden',
  },
  mapBackgroundImage: {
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
  turnCopy: {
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
  youBadge: {
    marginTop: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radii.full,
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
  },
  recenterButton: {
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
});
