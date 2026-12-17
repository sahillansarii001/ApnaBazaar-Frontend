import { useRouter } from 'expo-router';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Linking, Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ActionButton } from '@/components/buttons/ActionButton';
import { EmptyState } from '@/components/common/EmptyState';
import { type BadgeTone, StatusBadge } from '@/components/common/StatusBadge';
import { FilterChipRow } from '@/components/forms/FilterChipRow';
import { SearchField } from '@/components/forms/SearchField';
import { BottomSheetModal, SheetDetailCard } from '@/components/modals/BottomSheetModal';
import { PackageQrSheetModal } from '@/components/modals/PackageQrSheetModal';
import { appEnv } from '@/constants/env';
import {
  type CustomerOrderDetailPayload,
  customerService,
} from '@/services/customerService';
import { useCustomerStore } from '@/store/customerStore';
import { useSessionStore } from '@/store/sessionStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { CustomerOrderRecord, CustomerOrderStatus } from '@/types/domain';
import { formatRupees } from '@/utils/formatters';
import { RefreshableScrollView } from '@/components/common/RefreshableScrollView';
import { useWorkspaceRefresh } from '@/hooks/useWorkspaceRefresh';

function getOrderStatusBadgeTone(status: CustomerOrderStatus): BadgeTone {
  if (status === 'Delivered') return 'soft';
  if (status === 'Cancelled' || status === 'Pending Payment') return 'error';
  return 'accent';
}

const CANCELLABLE_RAW_STATUSES = new Set(['PENDING_PAYMENT', 'CONFIRMED']);

const ORDER_DATE_FILTERS = [
  { id: 'latest', label: 'Latest First' },
  { id: 'oldest', label: 'Oldest First' },
  { id: 'group', label: 'Group Deals' },
  { id: 'delivered', label: 'Delivered' },
];

export function CustomerOrdersScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const session = useSessionStore((state) => state.session);
  const orders = useCustomerStore((state) => state.orders);
  const reorderLastOrder = useCustomerStore((state) => state.reorderLastOrder);
  const cancelCustomerOrder = useCustomerStore((state) => state.cancelCustomerOrder);
  const hydrateCustomerWorkspace = useCustomerStore(
    (state) => state.hydrateCustomerWorkspace
  );

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDateSort, setSelectedDateSort] = useState('latest');
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);
  const [retryingOrderId, setRetryingOrderId] = useState<string | null>(null);
  const [selectedOrderForDetails, setSelectedOrderForDetails] =
    useState<CustomerOrderRecord | null>(null);
  const [orderDetails, setOrderDetails] = useState<CustomerOrderDetailPayload | null>(null);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [isCancellingOrder, setIsCancellingOrder] = useState(false);
  const [qrSheetState, setQrSheetState] = useState<{
    visible: boolean;
    packageId: string;
    orderNumber: string;
    packageCode?: string;
    qrDataUrl?: string;
    qrToken?: string;
    expiresAt?: string;
    isLoading: boolean;
    errorMessage: string | null;
  }>({
    visible: false,
    packageId: '',
    orderNumber: '',
    isLoading: false,
    errorMessage: null,
  });

  const refreshOrdersWorkspace = useCallback(async () => {
    if (session?.token && !appEnv.useMockData) {
      await hydrateCustomerWorkspace(session.token);
    }
  }, [session?.token, hydrateCustomerWorkspace]);

  useEffect(() => {
    if (!retryingOrderId || !session?.token || appEnv.useMockData) return;
    const poll = setInterval(() => {
      void customerService
        .fetchOrderPaymentStatus(retryingOrderId, session.token)
        .then(async (status) => {
          if (status.paymentStatus === 'CAPTURED') {
            setRetryingOrderId(null);
            setActionFeedback(`Payment confirmed for ${status.orderNumber}.`);
            await refreshOrdersWorkspace();
          }
        })
        .catch(() => {});
    }, 2500);
    return () => clearInterval(poll);
  }, [retryingOrderId, session?.token, refreshOrdersWorkspace]);

  const handleOpenOrderDetails = async (order: CustomerOrderRecord) => {
    setSelectedOrderForDetails(order);
    setOrderDetails(null);
    if (!session?.token || appEnv.useMockData) return;
    setIsLoadingDetails(true);
    try {
      const detail = await customerService.fetchOrderDetails(order.id, session.token);
      setOrderDetails(detail);
    } catch (error) {
      setActionFeedback(
        error instanceof Error ? error.message : 'Unable to load order breakdown.'
      );
    } finally {
      setIsLoadingDetails(false);
    }
  };

  const handleOpenHandoverQr = async (order: CustomerOrderRecord, packageId: string) => {
    if (!session?.token || appEnv.useMockData) return;
    setQrSheetState({
      visible: true,
      packageId,
      orderNumber: order.orderNumber,
      isLoading: true,
      errorMessage: null,
    });
    try {
      const issued = await customerService.issueHandoverQr(packageId, session.token);
      setQrSheetState({
        visible: true,
        packageId,
        orderNumber: order.orderNumber,
        packageCode: issued.packageCode,
        qrDataUrl: issued.qrDataUrl,
        qrToken: issued.token,
        expiresAt: issued.expiresAt,
        isLoading: false,
        errorMessage: null,
      });
    } catch (error) {
      setQrSheetState((prev) => ({
        ...prev,
        isLoading: false,
        errorMessage:
          error instanceof Error ? error.message : 'Unable to issue Handover QR right now.',
      }));
    }
  };

  const handleRetryPendingPayment = async (order: CustomerOrderRecord) => {
    if (!session?.token || appEnv.useMockData) return;
    setActionFeedback(null);
    try {
      const checkout = await customerService.createRazorpayCheckoutSession(
        order.id,
        session.token
      );
      if (checkout.alreadyCaptured) {
        setActionFeedback(`Order ${order.orderNumber} is already paid and confirmed.`);
        await refreshOrdersWorkspace();
        return;
      }
      if (checkout.checkoutPath) {
        setRetryingOrderId(order.id);
        const fullUrl = `${appEnv.apiBaseUrl}${checkout.checkoutPath}`;
        if (Platform.OS === 'web' && typeof window !== 'undefined') {
          window.open(fullUrl, '_blank', 'noopener,noreferrer');
        } else {
          await Linking.openURL(fullUrl);
        }
      }
    } catch (error) {
      setActionFeedback(
        error instanceof Error ? error.message : 'Unable to launch Razorpay checkout.'
      );
    }
  };

  const handleCancelOrder = async (orderId: string) => {
    setIsCancellingOrder(true);
    try {
      await cancelCustomerOrder(orderId, 'Cancelled by customer');
      setSelectedOrderForDetails(null);
      setOrderDetails(null);
      setActionFeedback('Order cancelled successfully.');
    } catch (error) {
      setActionFeedback(
        error instanceof Error ? error.message : 'Unable to cancel this order.'
      );
    } finally {
      setIsCancellingOrder(false);
    }
  };

  const filteredOrders = useMemo(() => {
    let result = [...orders];

    const query = searchQuery.trim().toLowerCase();
    if (query) {
      result = result.filter(
        (order) =>
          order.orderNumber.toLowerCase().includes(query) ||
          order.shopSummary.toLowerCase().includes(query) ||
          order.itemsSummary.toLowerCase().includes(query) ||
          order.placedAtText.toLowerCase().includes(query)
      );
    }

    if (selectedDateSort === 'group') {
      result = result.filter((order) => order.isGroupOrder);
    } else if (selectedDateSort === 'delivered') {
      result = result.filter((order) => order.status === 'Delivered');
    } else if (selectedDateSort === 'oldest') {
      result = result.reverse();
    }

    return result;
  }, [orders, searchQuery, selectedDateSort]);

  const { refreshing, onRefresh, isLoading } = useWorkspaceRefresh();


  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 10) }]}>
        <Text style={[typography.headlineMd, styles.title]}>My Orders</Text>
        <Text style={[typography.bodySm, styles.subtitle]}>
          Track individual and group grocery deliveries
        </Text>

        {session && orders.length > 0 ? (
          <View style={styles.headerControls}>
            <SearchField
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search order #, shop, or item..."
            />
            <FilterChipRow
              options={ORDER_DATE_FILTERS}
              selectedId={selectedDateSort}
              onSelect={setSelectedDateSort}
              equalWidthGrid
            />
          </View>
        ) : null}
      </View>

      <RefreshableScrollView refreshing={refreshing} onRefresh={onRefresh} isLoading={isLoading}
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {!session ? (
          <EmptyState
            icon="receipt_long"
            title="Sign in to view your orders"
            description="Browse groceries and build your cart freely. Sign in when you are ready to proceed with an order."
            actionLabel="Sign In"
            onActionPress={() => router.push('/(auth)/role-portal')}
          />
        ) : orders.length === 0 ? (
          <EmptyState
            icon="receipt_long"
            title="No orders yet"
            description="Orders placed from your Multi-Shop Cart will appear here."
            actionLabel="Start Shopping"
            onActionPress={() => router.replace('/(customer)')}
          />
        ) : filteredOrders.length === 0 ? (
          <EmptyState
            icon="search_off"
            title="No matching orders"
            description="Try adjusting your search keywords or date filter options."
          />
        ) : (
          filteredOrders.map((order) => {
            const firstHandoverPkg = order.packages?.find((pkg) => !pkg.handoverVerified);
            const isPendingPayment = order.status === 'Pending Payment';
            const canShowHandoverQr =
              Boolean(firstHandoverPkg) &&
              order.status !== 'Delivered' &&
              order.status !== 'Cancelled' &&
              !isPendingPayment;

            return (
              <View key={order.id} style={styles.card}>
                <View style={styles.topRow}>
                  <View style={styles.codeGroup}>
                    <Text style={[typography.monoMd, styles.primaryText]}>{order.orderNumber}</Text>
                    {order.isGroupOrder ? <StatusBadge label="Group Deal" tone="primary" /> : null}
                  </View>
                  <StatusBadge
                    label={order.status}
                    tone={getOrderStatusBadgeTone(order.status)}
                    pill
                  />
                </View>

                <View>
                  <Text style={[typography.titleMd, styles.title]}>{order.shopSummary}</Text>
                  <Text style={[typography.bodySm, styles.subtitle]}>{order.itemsSummary}</Text>
                  {order.packages && order.packages.length > 0 ? (
                    <Text style={[typography.monoMd, styles.packageHint]}>
                      Packages: {order.packages.map((p) => p.packageCode).join(', ')}
                    </Text>
                  ) : null}
                </View>

                <View style={styles.bottomRow}>
                  <View>
                    <Text style={[typography.titleMd, typography.tabular, styles.title]}>
                      {formatRupees(order.totalAmount)}
                    </Text>
                    <Text style={[typography.bodySm, styles.subtitle]}>
                      {order.placedAtText} • {order.paymentLabel}
                    </Text>
                  </View>
                </View>

                <View style={styles.actionRow}>
                  <ActionButton
                    label="Details"
                    variant="secondary"
                    compact
                    onPress={() => {
                      void handleOpenOrderDetails(order);
                    }}
                  />
                  {isPendingPayment ? (
                    <ActionButton
                      label="Complete Payment"
                      variant="primary"
                      compact
                      onPress={() => {
                        void handleRetryPendingPayment(order);
                      }}
                    />
                  ) : canShowHandoverQr && firstHandoverPkg ? (
                    <ActionButton
                      label="Show Handover QR"
                      variant="primary"
                      compact
                      onPress={() => {
                        void handleOpenHandoverQr(order, firstHandoverPkg.id);
                      }}
                    />
                  ) : (
                    <ActionButton
                      label="Reorder"
                      variant="soft"
                      compact
                      onPress={async () => {
                        await reorderLastOrder(order.id);
                        router.push('/(customer)/cart');
                      }}
                    />
                  )}
                </View>
              </View>
            );
          })
        )}
      </RefreshableScrollView>

      {actionFeedback ? (
        <View style={styles.feedbackBar}>
          <Text style={[typography.bodySm, styles.feedbackText]}>{actionFeedback}</Text>
        </View>
      ) : null}

      <BottomSheetModal
        visible={Boolean(selectedOrderForDetails)}
        title={selectedOrderForDetails ? `Order ${selectedOrderForDetails.orderNumber}` : 'Order Details'}
        subtitle={selectedOrderForDetails?.shopSummary}
        onClose={() => {
          setSelectedOrderForDetails(null);
          setOrderDetails(null);
        }}
      >
        {selectedOrderForDetails ? (
          <View style={styles.detailSheetContent}>
            <SheetDetailCard
              rows={[
                {
                  label: 'Order Status',
                  value: selectedOrderForDetails.status,
                  tone: 'primary',
                },
                {
                  label: 'Payment',
                  value: selectedOrderForDetails.paymentLabel,
                },
                {
                  label: 'Payable Total',
                  value: formatRupees(selectedOrderForDetails.totalAmount),
                  tabular: true,
                },
                ...(orderDetails?.order.deliveryAddressSnapshot
                  ? [
                      {
                        label: 'Deliver To',
                        value: `${orderDetails.order.flatLabel}, ${orderDetails.order.buildingName}`,
                      },
                    ]
                  : []),
              ]}
            />

            {isLoadingDetails ? (
              <Text style={[typography.bodySm, styles.subtitle]}>
                Loading shop fulfilment & status timeline...
              </Text>
            ) : orderDetails ? (
              <>
                <View style={styles.sectionBlock}>
                  <Text style={[typography.labelMd, styles.title]}>Shop Fulfilment</Text>
                  {orderDetails.shopOrders.map((shopOrder) => (
                    <View key={shopOrder._id} style={styles.shopFulfilRow}>
                      <Text style={[typography.bodyMd, styles.title]}>
                        {shopOrder.shopId?.name ?? shopOrder.vendorOrderNumber}
                      </Text>
                      <StatusBadge label={shopOrder.status} tone="accent" />
                    </View>
                  ))}
                </View>

                <View style={styles.sectionBlock}>
                  <Text style={[typography.labelMd, styles.title]}>Status Timeline</Text>
                  {orderDetails.statusHistory.map((step) => (
                    <View key={step._id} style={styles.timelineRow}>
                      <Text style={[typography.labelSm, styles.primaryText]}>{step.toStatus}</Text>
                      {step.note ? (
                        <Text style={[typography.bodySm, styles.subtitle]}>{step.note}</Text>
                      ) : null}
                    </View>
                  ))}
                </View>
              </>
            ) : null}

            <View style={styles.sheetActions}>
              {selectedOrderForDetails.packages && selectedOrderForDetails.packages.length > 0 &&
              selectedOrderForDetails.status !== 'Delivered' &&
              selectedOrderForDetails.status !== 'Cancelled' &&
              selectedOrderForDetails.status !== 'Pending Payment' ? (
                <ActionButton
                  label="Show Handover QR for Delivery Partner"
                  onPress={() => {
                    const targetPkg = selectedOrderForDetails.packages?.[0];
                    setSelectedOrderForDetails(null);
                    if (targetPkg) {
                      void handleOpenHandoverQr(selectedOrderForDetails, targetPkg.id);
                    }
                  }}
                />
              ) : null}

              {CANCELLABLE_RAW_STATUSES.has(
                orderDetails?.order.overallStatus ??
                  selectedOrderForDetails.rawStatus ??
                  ''
              ) ? (
                <ActionButton
                  label={isCancellingOrder ? 'Cancelling Order...' : 'Cancel Order'}
                  variant="danger"
                  loading={isCancellingOrder}
                  onPress={() => {
                    void handleCancelOrder(selectedOrderForDetails.id);
                  }}
                />
              ) : null}

              <ActionButton
                label="Reorder Items"
                variant="soft"
                onPress={async () => {
                  const id = selectedOrderForDetails.id;
                  setSelectedOrderForDetails(null);
                  await reorderLastOrder(id);
                  router.push('/(customer)/cart');
                }}
              />
            </View>
          </View>
        ) : null}
      </BottomSheetModal>

      <PackageQrSheetModal
        visible={qrSheetState.visible}
        title={`Handover QR • ${qrSheetState.orderNumber}`}
        subtitle="Show this QR or signed token to your Delivery Partner at your doorstep."
        packageCode={qrSheetState.packageCode}
        qrDataUrl={qrSheetState.qrDataUrl}
        qrToken={qrSheetState.qrToken}
        expiresAt={qrSheetState.expiresAt}
        isLoading={qrSheetState.isLoading}
        errorMessage={qrSheetState.errorMessage}
        onRefresh={() => {
          const order = orders.find((o) => o.orderNumber === qrSheetState.orderNumber);
          if (order && qrSheetState.packageId) {
            void handleOpenHandoverQr(order, qrSheetState.packageId);
          }
        }}
        onClose={() =>
          setQrSheetState((prev) => ({ ...prev, visible: false, errorMessage: null }))
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.background,
  },
  header: {
    backgroundColor: palette.surface,
    borderBottomWidth: 1,
    borderBottomColor: palette.outlineVariant,
    paddingHorizontal: spacing.pageMargin,
    paddingBottom: spacing.gutterMd,
    gap: spacing.gutterSm,
  },
  title: {
    color: palette.onSurface,
  },
  subtitle: {
    color: palette.onSurfaceVariant,
  },
  primaryText: {
    color: palette.primary,
  },
  headerControls: {
    gap: spacing.gutterSm,
    paddingTop: spacing.gutterXs,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.pageMargin,
    gap: spacing.gutterMd,
    paddingBottom: spacing.gutterXl,
  },
  card: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    gap: spacing.gutterSm,
    ...cardElevation,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  codeGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterXs,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.gutterSm,
    borderTopWidth: 1,
    borderTopColor: palette.outlineVariant,
  },
  packageHint: {
    color: palette.primary,
    marginTop: 4,
  },
  actionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.gutterSm,
    paddingTop: spacing.gutterXs,
  },
  feedbackBar: {
    backgroundColor: palette.primaryContainer,
    paddingHorizontal: spacing.pageMargin,
    paddingVertical: spacing.gutterSm,
    borderTopWidth: 1,
    borderTopColor: palette.outlineVariant,
  },
  feedbackText: {
    color: palette.onPrimaryContainer,
  },
  detailSheetContent: {
    gap: spacing.gutterMd,
  },
  sectionBlock: {
    gap: spacing.gutterXs,
  },
  shopFulfilRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: palette.surfaceContainer,
    borderRadius: radii.md,
    padding: spacing.gutterSm,
  },
  timelineRow: {
    paddingVertical: 4,
    borderLeftWidth: 2,
    borderLeftColor: palette.primary,
    paddingLeft: spacing.gutterSm,
  },
  sheetActions: {
    gap: spacing.gutterSm,
  },
});
