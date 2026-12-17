import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';
import { deliveryService } from '@/services/deliveryService';
import { useSessionStore } from '@/store/sessionStore';
import { EmptyState } from '@/components/common/EmptyState';
import { ContextualHeader } from '@/components/navigation/ContextualHeader';
import { DeliveryRouteBottomPanel } from '@/features/delivery/components/DeliveryRouteBottomPanel';
import { RouteMapCanvas } from '@/features/delivery/components/RouteMapCanvas';
import { useDeliveryStore } from '@/store/deliveryStore';
import { palette } from '@/theme/tokens';
import { typography } from '@/theme/typography';

export function DeliveryActiveMapScreen() {
  const router = useRouter();
  const assignments = useDeliveryStore((state) => state.assignments);
  const activeAssignment =
    assignments.find((assignment) => assignment.status === 'active') ?? assignments[0];
  const [isRecentered, setIsRecentered] = useState(false);
  const [partnerCoords, setPartnerCoords] = useState<{
    latitude: number;
    longitude: number;
  } | null>(null);

  useEffect(() => {
    let subscription: { remove?: () => void } | null = null;
    let cancelled = false;
    (async () => {
      try {
        // eslint-disable-next-line @typescript-eslint/no-var-requires, @typescript-eslint/no-require-imports
        const Location = require('expo-location');
        const permission = await Location.requestForegroundPermissionsAsync();
        if (permission.status !== Location.PermissionStatus.GRANTED || cancelled) return;
        subscription = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.High,
            timeInterval: 5000,
            distanceInterval: 10,
          },
          (position: { coords: { latitude: number; longitude: number } }) => {
            const coords = {
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
            };
            setPartnerCoords(coords);
            const token = useSessionStore.getState().session?.token;
            if (token) {
              void deliveryService.updateLocation(coords.latitude, coords.longitude, token);
            }
          }
        );
      } catch {
        // Location tracking is optional; keep the screen usable without it.
      }
    })();
    return () => {
      cancelled = true;
      subscription?.remove?.();
    };
  }, []);

  if (!activeAssignment) {
    return (
      <View style={styles.screenContainer}>
        <ContextualHeader title="Active Route" onBack={() => router.back()} />
        <EmptyState
          icon="local_shipping"
          title="No active delivery route"
          description="Accept an incoming delivery request to view pickup and customer drop navigation."
          actionLabel="View Requests"
          onActionPress={() => router.replace('/(delivery)/requests')}
        />
      </View>
    );
  }

  const isOutForDelivery =
    activeAssignment.tagLabel.includes('Out for Delivery') ||
    activeAssignment.tagLabel.includes('Customer Drop') ||
    activeAssignment.packages.every((pkg) => pkg.verified);

  const targetLatitude = isOutForDelivery
    ? activeAssignment.dropLatitude
    : activeAssignment.pickupLatitude;
  const targetLongitude = isOutForDelivery
    ? activeAssignment.dropLongitude
    : activeAssignment.pickupLongitude;
  const liveDistanceKm =
    partnerCoords && targetLatitude != null && targetLongitude != null
      ? haversineKm(partnerCoords, {
          latitude: targetLatitude,
          longitude: targetLongitude,
        })
      : null;

  return (
    <View style={styles.screenContainer}>
      <ContextualHeader
        title={`${activeAssignment.orderNumber} • ${isOutForDelivery ? 'Customer Drop' : 'Shop Pickup'}`}
        subtitle={
          isOutForDelivery
            ? `En route to ${activeAssignment.dropTitle}`
            : `En route to ${activeAssignment.pickupShopName}`
        }
        monoSubtitle
        onBack={() => router.back()}
        rightSlot={
          <View style={styles.etaColumn}>
            <Text style={[typography.titleMd, typography.tabular, styles.primaryText]}>
              {isOutForDelivery ? '8 mins' : '4 mins'}
            </Text>
            <Text style={[typography.bodySm, typography.tabular, styles.mutedText]}>
              {liveDistanceKm != null
                ? `${liveDistanceKm.toFixed(1)} km to ${isOutForDelivery ? 'customer' : 'vendor'}`
                : isOutForDelivery
                  ? `${activeAssignment.totalDistanceKm} km total`
                  : activeAssignment.pickupDistanceText}
            </Text>
          </View>
        }
      />

      <RouteMapCanvas
        pickupShopName={isOutForDelivery ? activeAssignment.dropTitle : activeAssignment.pickupShopName}
        isRecentered={isRecentered}
        onToggleRecenter={() => setIsRecentered((wasCentered) => !wasCentered)}
      />

      <DeliveryRouteBottomPanel
        assignment={activeAssignment}
        onCallCustomer={() =>
          Linking.openURL(`tel:${activeAssignment.dropCustomerPhone}`).catch(() => {})
        }
        onOpenOrderInfo={() =>
          router.push(isOutForDelivery ? '/(delivery)/customer-delivery' : '/(delivery)/shop-pickup')
        }
        onMarkArrived={() =>
          router.push(isOutForDelivery ? '/(delivery)/customer-delivery' : '/(delivery)/shop-pickup')
        }
      />
    </View>
  );
}

function haversineKm(
  from: { latitude: number; longitude: number },
  to: { latitude: number; longitude: number }
) {
  const radiusKm = 6371;
  const dLat = ((to.latitude - from.latitude) * Math.PI) / 180;
  const dLng = ((to.longitude - from.longitude) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((from.latitude * Math.PI) / 180) *
      Math.cos((to.latitude * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return radiusKm * c;
}

const styles = StyleSheet.create({
  screenContainer: {
    flex: 1,
    backgroundColor: palette.background,
  },
  etaColumn: {
    alignItems: 'flex-end',
  },
  primaryText: {
    color: palette.primary,
  },
  mutedText: {
    color: palette.onSurfaceVariant,
  },
});
