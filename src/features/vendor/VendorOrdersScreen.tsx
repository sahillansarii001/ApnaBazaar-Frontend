import { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ActionButton } from '@/components/buttons/ActionButton';
import { EmptyState } from '@/components/common/EmptyState';
import { type BadgeTone, StatusBadge } from '@/components/common/StatusBadge';
import { FilterChipRow } from '@/components/forms/FilterChipRow';
import { PackageQrSheetModal } from '@/components/modals/PackageQrSheetModal';
import { appEnv } from '@/constants/env';
import { vendorService } from '@/services/vendorService';
import { useSessionStore } from '@/store/sessionStore';
import { useVendorStore } from '@/store/vendorStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { VendorOrder, VendorOrderStatus } from '@/types/domain';
import { formatRupees } from '@/utils/formatters';
import { RefreshableScrollView } from '@/components/common/RefreshableScrollView';
import { useWorkspaceRefresh } from '@/hooks/useWorkspaceRefresh';

function getVendorStageBadge(status: VendorOrderStatus): { label: string; tone: BadgeTone } {
  switch (status) {
    case 'new':
      return { label: 'New Order', tone: 'accentSolid' };
    case 'preparing':
      return { label: 'Preparing', tone: 'accent' };
    case 'ready':
      return { label: 'Ready for Pickup', tone: 'primary' };
    case 'done':
    default:
      return { label: 'Picked Up', tone: 'soft' };
  }
}

export function VendorOrdersScreen() {
  const insets = useSafeAreaInsets();
  const session = useSessionStore((state) => state.session);
  const orders = useVendorStore((state) => state.orders);
  const syncError = useVendorStore((state) => state.syncError);
  const updateOrderStatus = useVendorStore((state) => state.updateOrderStatus);
  const rejectOrder = useVendorStore((state) => state.rejectOrder);
  const [selectedStageTab, setSelectedStageTab] = useState<'all' | VendorOrderStatus>('all');
  const [pickupQrSheet, setPickupQrSheet] = useState<{
    visible: boolean;
    shopOrderId: string;
    orderNumber: string;
    packageCode?: string;
    qrDataUrl?: string;
    qrToken?: string;
    expiresAt?: string;
    isLoading: boolean;
    errorMessage: string | null;
  }>({
    visible: false,
    shopOrderId: '',
    orderNumber: '',
    isLoading: false,
    errorMessage: null,
  });

  const handleOpenPickupQr = async (order: VendorOrder) => {
    setPickupQrSheet({
      visible: true,
      shopOrderId: order.id,
      orderNumber: order.orderNumber,
      isLoading: true,
      errorMessage: null,
    });
    if (appEnv.useMockData || !session?.token) {
      setPickupQrSheet((prev) => ({
        ...prev,
        isLoading: false,
        errorMessage: 'Sign in with live backend enabled to generate package pickup QR.',
      }));
      return;
    }
    try {
      const issued = await vendorService.fetchPickupQr(order.id, session.token);
      setPickupQrSheet({
        visible: true,
        shopOrderId: order.id,
        orderNumber: order.orderNumber,
        packageCode: issued.packageCode,
        qrDataUrl: issued.qrDataUrl,
        qrToken: issued.token,
        expiresAt: issued.expiresAt,
        isLoading: false,
        errorMessage: null,
      });
    } catch (error) {
      setPickupQrSheet((prev) => ({
        ...prev,
        isLoading: false,
        errorMessage:
          error instanceof Error ? error.message : 'Unable to fetch pickup QR right now.',
      }));
    }
  };

  const shopName = session?.shopName ?? session?.fullName ?? 'My Shop';
  const newOrdersCount = orders.filter((order) => order.status === 'new').length;
  const preparingOrdersCount = orders.filter((order) => order.status === 'preparing').length;
  const readyOrdersCount = orders.filter((order) => order.status === 'ready').length;
  const completedOrdersCount = orders.filter((order) => order.status === 'done').length;

  const stageFilterOptions = [
    { id: 'all', label: `All (${orders.length})` },
    { id: 'new', label: `New (${newOrdersCount})` },
    { id: 'preparing', label: `Preparing (${preparingOrdersCount})` },
    { id: 'ready', label: `Ready (${readyOrdersCount})` },
    { id: 'done', label: `Done (${completedOrdersCount})` },
  ];

  const matchingOrders = useMemo(() => {
    if (selectedStageTab === 'all') return orders;
    return orders.filter((order) => order.status === selectedStageTab);
  }, [orders, selectedStageTab]);

  const { refreshing, onRefresh, isLoading } = useWorkspaceRefresh();


  return (
    <View style={styles.screenContainer}>
      <View style={[styles.stickyHeader, { paddingTop: Math.max(insets.top, 10) }]}>
        <View style={styles.headerTopRow}>
          <View>
            <Text style={[typography.headlineMd, styles.titleText]}>Orders</Text>
            <Text style={[typography.bodySm, styles.subtitleText]}>
              {shopName} • {orders.length} active today
            </Text>
          </View>
          <StatusBadge label={`${newOrdersCount} New`} tone="accent" pill />
        </View>

        <FilterChipRow
          options={stageFilterOptions}
          selectedId={selectedStageTab}
          onSelect={(stageId) => setSelectedStageTab(stageId as 'all' | VendorOrderStatus)}
          equalWidthGrid
        />
      </View>

      <RefreshableScrollView refreshing={refreshing} onRefresh={onRefresh} isLoading={isLoading}
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {syncError ? (
          <View style={styles.errorBanner}>
            <Text style={[typography.bodySm, styles.errorBannerText]}>{syncError}</Text>
          </View>
        ) : null}

        {matchingOrders.length === 0 ? (
          <EmptyState
            icon="receipt_long"
            title="No orders in this stage"
            description="Orders move automatically as you accept, pack, and mark them ready."
          />
        ) : (
          matchingOrders.map((order) => {
            const stageBadge = getVendorStageBadge(order.status);
            return (
              <View key={order.id} style={styles.orderCard}>
                <View style={styles.orderTopRow}>
                  <View style={styles.orderSummaryColumn}>
                    <View style={styles.orderNumberRow}>
                      <Text
                        style={[
                          typography.monoMd,
                          { color: order.status === 'new' ? palette.primary : palette.onSurface },
                        ]}
                      >
                        {order.orderNumber}
                      </Text>
                      {order.isGroupDeal ? <StatusBadge label="Group Deal" tone="primary" /> : null}
                      <StatusBadge label={stageBadge.label} tone={stageBadge.tone} />
                    </View>
                    <Text style={[typography.titleMd, styles.titleText]}>{order.customerName}</Text>
                    <Text style={[typography.bodySm, typography.tabular, styles.subtitleText]}>
                      {order.summaryText}
                    </Text>
                  </View>

                  <View style={styles.orderAmountColumn}>
                    <Text style={[typography.titleLg, typography.tabular, styles.titleText]}>
                      {formatRupees(order.amount)}
                    </Text>
                    <Text style={[typography.labelSm, styles.primaryText]}>
                      {order.paymentStatus}
                    </Text>
                  </View>
                </View>

                <View style={styles.itemsBox}>
                  <Text style={[typography.bodySm, styles.titleText]}>{order.itemsLine}</Text>
                  <Text style={[typography.bodySm, styles.subtitleText]}>{order.addressLine}</Text>
                </View>

                {order.groupParticipants && order.groupParticipants.length > 0 ? (
                  <View style={styles.groupParticipantsBox}>
                    <Text style={[typography.labelSm, styles.primaryText]}>
                      Resident Order Details
                    </Text>
                    {order.groupParticipants.map((participant) => (
                      <View key={participant.shopOrderId} style={styles.groupParticipantRow}>
                        <Text style={[typography.labelMd, styles.titleText]}>
                          {participant.name} • {participant.addressLine}
                        </Text>
                        <Text
                          style={[
                            typography.bodySm,
                            typography.tabular,
                            styles.subtitleText,
                          ]}
                        >
                          {participant.orderNumber} • {participant.itemsLine} •{' '}
                          {formatRupees(participant.amount)} • {participant.paymentStatus}
                        </Text>
                      </View>
                    ))}
                  </View>
                ) : null}

                {order.status === 'new' ? (
                  <View style={styles.actionRow}>
                    <ActionButton
                      label="Reject"
                      variant="destructive"
                      compact
                      onPress={() => rejectOrder(order.id)}
                      style={styles.flexActionButton}
                    />
                    <ActionButton
                      label="Accept Order"
                      variant="primary"
                      compact
                      onPress={() => updateOrderStatus(order.id, 'preparing')}
                      style={styles.flexActionButton}
                    />
                  </View>
                ) : order.status === 'preparing' ? (
                  <ActionButton
                    label="Mark Ready for Pickup"
                    variant="primary"
                    compact
                    onPress={() => updateOrderStatus(order.id, 'ready')}
                  />
                ) : order.status === 'ready' ? (
                  order.groupParticipants && order.groupParticipants.length > 1 ? (
                    <View style={styles.groupPickupColumn}>
                      <Text style={[typography.bodySm, styles.pickupWaitingText]}>
                        Waiting for delivery partner to scan Pickup QR for each resident order
                      </Text>
                      {order.groupParticipants.map((participant) => (
                        <ActionButton
                          key={`qr-${participant.shopOrderId}`}
                          label={`Show Pickup QR • ${participant.name}`}
                          variant="secondary"
                          compact
                          onPress={() => {
                            void handleOpenPickupQr({
                              ...order,
                              id: participant.shopOrderId,
                              orderNumber: participant.orderNumber,
                            });
                          }}
                        />
                      ))}
                    </View>
                  ) : (
                    <View style={styles.readyPickupRow}>
                      <Text style={[typography.bodySm, styles.pickupWaitingText]}>
                        Waiting for delivery partner to scan Pickup QR
                      </Text>
                      <ActionButton
                        label="Show Pickup QR"
                        variant="secondary"
                        compact
                        onPress={() => {
                          void handleOpenPickupQr(order);
                        }}
                      />
                    </View>
                  )
                ) : null}
              </View>
            );
          })
        )}
      </RefreshableScrollView>

      <PackageQrSheetModal
        visible={pickupQrSheet.visible}
        title={`Shop Pickup QR • ${pickupQrSheet.orderNumber}`}
        subtitle="Have the assigned Delivery Partner scan this QR or copy the signed verification token upon pickup."
        packageCode={pickupQrSheet.packageCode}
        qrDataUrl={pickupQrSheet.qrDataUrl}
        qrToken={pickupQrSheet.qrToken}
        expiresAt={pickupQrSheet.expiresAt}
        isLoading={pickupQrSheet.isLoading}
        errorMessage={pickupQrSheet.errorMessage}
        onRefresh={() => {
          const target = orders.find(
            (o) =>
              o.id === pickupQrSheet.shopOrderId ||
              o.shopOrderIds?.includes(pickupQrSheet.shopOrderId)
          );
          if (target) {
            void handleOpenPickupQr({
              ...target,
              id: pickupQrSheet.shopOrderId,
              orderNumber: pickupQrSheet.orderNumber,
            });
          }
        }}
        onClose={() =>
          setPickupQrSheet((prev) => ({ ...prev, visible: false, errorMessage: null }))
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screenContainer: {
    flex: 1,
    backgroundColor: palette.background,
  },
  stickyHeader: {
    backgroundColor: palette.surface,
    borderBottomWidth: 1,
    borderBottomColor: palette.outlineVariant,
    paddingHorizontal: spacing.pageMargin,
    paddingBottom: spacing.gutterMd,
    gap: spacing.gutterMd,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleText: {
    color: palette.onSurface,
  },
  subtitleText: {
    color: palette.onSurfaceVariant,
  },
  primaryText: {
    color: palette.primary,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.pageMargin,
    gap: spacing.gutterMd,
    paddingBottom: spacing.gutterXl,
  },
  orderCard: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    gap: spacing.gutterSm,
    ...cardElevation,
  },
  orderTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  orderSummaryColumn: {
    flex: 1,
    gap: 2,
  },
  orderNumberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterXs,
  },
  orderAmountColumn: {
    alignItems: 'flex-end',
  },
  itemsBox: {
    backgroundColor: palette.surfaceContainerLow,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.default,
    padding: spacing.gutterSm,
    gap: 2,
  },
  groupParticipantsBox: {
    backgroundColor: palette.primarySoft,
    borderWidth: 1,
    borderColor: palette.primary,
    borderRadius: radii.default,
    padding: spacing.gutterSm,
    gap: spacing.gutterXs,
  },
  groupParticipantRow: {
    gap: 2,
  },
  groupPickupColumn: {
    gap: spacing.gutterXs,
    paddingTop: spacing.gutterXs,
  },
  actionRow: {
    flexDirection: 'row',
    gap: spacing.gutterSm,
    paddingTop: spacing.gutterXs,
  },
  flexActionButton: {
    flex: 1,
  },
  readyPickupRow: {
    gap: spacing.gutterXs,
    paddingTop: spacing.gutterXs,
  },
  pickupWaitingText: {
    color: palette.onSurfaceVariant,
  },
  errorBanner: {
    backgroundColor: palette.errorContainer,
    borderRadius: radii.md,
    padding: spacing.gutterSm,
  },
  errorBannerText: {
    color: palette.onErrorContainer,
  },
});
