import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ActionButton } from '@/components/buttons/ActionButton';
import { EmptyState } from '@/components/common/EmptyState';
import { StatusBadge } from '@/components/common/StatusBadge';
import { FilterChipRow } from '@/components/forms/FilterChipRow';
import { appEnv } from '@/constants/env';
import { useVendorStore } from '@/store/vendorStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { VendorOrderStatus } from '@/types/domain';
import { formatRupees } from '@/utils/formatters';

export function VendorOrdersScreen() {
  const insets = useSafeAreaInsets();
  const orders = useVendorStore((state) => state.orders);
  const updateOrderStatus = useVendorStore((state) => state.updateOrderStatus);
  const rejectOrder = useVendorStore((state) => state.rejectOrder);
  const [selectedStageTab, setSelectedStageTab] = useState<'all' | VendorOrderStatus>('all');

  const newOrdersCount = orders.filter((order) => order.status === 'new').length;
  const preparingOrdersCount = orders.filter((order) => order.status === 'preparing').length;
  const readyOrdersCount = orders.filter((order) => order.status === 'ready').length;
  const completedOrdersCount = orders.filter((order) => order.status === 'done').length;

  const stageFilterOptions = [
    { id: 'all', label: `New (${appEnv.useMockData ? newOrdersCount + 2 : newOrdersCount})` },
    {
      id: 'preparing',
      label: `Preparing (${appEnv.useMockData ? preparingOrdersCount + 2 : preparingOrdersCount})`,
    },
    {
      id: 'ready',
      label: `Ready (${appEnv.useMockData ? readyOrdersCount + 1 : readyOrdersCount})`,
    },
    {
      id: 'done',
      label: `Done (${appEnv.useMockData ? completedOrdersCount + 32 : completedOrdersCount})`,
    },
  ];

  const matchingOrders = useMemo(() => {
    if (selectedStageTab === 'all') return orders;
    return orders.filter((order) => order.status === selectedStageTab);
  }, [orders, selectedStageTab]);

  return (
    <View style={styles.screenContainer}>
      <View style={[styles.stickyHeader, { paddingTop: Math.max(insets.top, 10) }]}>
        <View style={styles.headerTopRow}>
          <View>
            <Text style={[typography.headlineMd, styles.titleText]}>Orders</Text>
            <Text style={[typography.bodySm, styles.subtitleText]}>
              Sharma Grocery • {appEnv.useMockData ? orders.length + 9 : orders.length} active today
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

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {matchingOrders.length === 0 ? (
          <EmptyState
            icon="receipt_long"
            title="No orders in this stage"
            description="Orders move automatically as you accept, pack, and mark them ready."
          />
        ) : (
          matchingOrders.map((order) => (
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
                    {order.isGroupDeal ? (
                      <StatusBadge label="Group Deal" tone="primary" />
                    ) : (
                      <StatusBadge
                        label={
                          order.status === 'preparing'
                            ? 'Preparing'
                            : order.status === 'ready'
                              ? 'Ready'
                              : 'Completed'
                        }
                        tone={order.status === 'preparing' ? 'accent' : 'soft'}
                      />
                    )}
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
                <ActionButton
                  label="Handed Over to Partner"
                  variant="secondary"
                  compact
                  onPress={() => updateOrderStatus(order.id, 'done')}
                />
              ) : null}
            </View>
          ))
        )}
      </ScrollView>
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
  actionRow: {
    flexDirection: 'row',
    gap: spacing.gutterSm,
    paddingTop: spacing.gutterXs,
  },
  flexActionButton: {
    flex: 1,
  },
});
