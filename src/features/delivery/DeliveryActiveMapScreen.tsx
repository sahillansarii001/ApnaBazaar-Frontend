import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';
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

  return (
    <View style={styles.screenContainer}>
      <ContextualHeader
        title={`${activeAssignment.orderNumber} • Pickup`}
        subtitle={`En route to ${activeAssignment.pickupShopName}`}
        monoSubtitle
        onBack={() => router.back()}
        rightSlot={
          <View style={styles.etaColumn}>
            <Text style={[typography.titleMd, typography.tabular, styles.primaryText]}>
              4 mins
            </Text>
            <Text style={[typography.bodySm, typography.tabular, styles.mutedText]}>
              {activeAssignment.pickupDistanceText}
            </Text>
          </View>
        }
      />

      <RouteMapCanvas
        pickupShopName={activeAssignment.pickupShopName}
        isRecentered={isRecentered}
        onToggleRecenter={() => setIsRecentered((wasCentered) => !wasCentered)}
      />

      <DeliveryRouteBottomPanel
        assignment={activeAssignment}
        onCallCustomer={() =>
          Linking.openURL(`tel:${activeAssignment.dropCustomerPhone}`).catch(() => {})
        }
        onOpenOrderInfo={() => router.push('/(delivery)/shop-pickup')}
        onMarkArrived={() => router.push('/(delivery)/shop-pickup')}
      />
    </View>
  );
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
