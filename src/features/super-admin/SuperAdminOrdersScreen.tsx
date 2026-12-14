import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EmptyState } from '@/components/common/EmptyState';
import { StatusBadge } from '@/components/common/StatusBadge';
import { FilterChipRow } from '@/components/forms/FilterChipRow';
import { BottomSheetModal, SheetDetailCard } from '@/components/modals/BottomSheetModal';
import { appEnv } from '@/constants/env';
import { useSuperAdminStore } from '@/store/superAdminStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { PlatformOrderRecord } from '@/types/domain';
import { formatRupees } from '@/utils/formatters';

const ORDER_STATUS_CHIPS = [
  { id: 'All', label: 'All' },
  { id: 'Pending', label: 'Pending' },
  { id: 'Preparing', label: 'Preparing' },
  { id: 'Out for Delivery', label: 'Out for Delivery' },
  { id: 'Delivered', label: 'Delivered' },
];

export function SuperAdminOrdersScreen() {
  const insets = useSafeAreaInsets();
  const orders = useSuperAdminStore((state) => state.orders);
  const platformStats = useSuperAdminStore((state) => state.platformStats);
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedOrder, setSelectedOrder] = useState<PlatformOrderRecord | null>(null);

  const visibleOrders = useMemo(() => {
    if (statusFilter === 'All') return orders;
    return orders.filter((orderRecord) => orderRecord.status === statusFilter);
  }, [orders, statusFilter]);

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 10) }]}>
        <View style={styles.headerTop}>
          <View>
            <Text style={[typography.titleLg, styles.title]}>Global Orders</Text>
            <Text style={[typography.bodySm, typography.tabular, styles.subtitle]}>
              {!appEnv.useMockData && platformStats
                ? `${platformStats.totalOrders} orders today across ${platformStats.vendorsCount} shops`
                : '1,428 orders today across 312 shops'}
            </Text>
          </View>
          <StatusBadge label="98.4% SLA" tone="soft" pill />
        </View>

        <FilterChipRow
          options={ORDER_STATUS_CHIPS}
          selectedId={statusFilter}
          onSelect={setStatusFilter}
        />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {visibleOrders.length === 0 ? (
          <EmptyState
            icon="receipt_long"
            title="No orders in this status"
            description="Select All to view active and cancelled platform orders."
          />
        ) : (
          visibleOrders.map((order) => {
            const isCancelled = order.status === 'Cancelled';
            const badgeTone = isCancelled
              ? 'error'
              : order.status === 'Preparing'
                ? 'accent'
                : 'primary';

            return (
              <View key={order.id} style={styles.card}>
                <View style={styles.topRow}>
                  <View style={styles.leftCol}>
                    <View style={styles.codeRow}>
                      <Text
                        style={[
                          typography.monoMd,
                          { color: isCancelled ? palette.onSurfaceVariant : palette.primary },
                        ]}
                      >
                        {order.orderNumber}
                      </Text>
                      <StatusBadge label={order.status} tone={badgeTone} pill />
                    </View>
                    <Text style={[typography.titleMd, styles.title, styles.mt4]}>
                      {order.customerName}
                    </Text>
                    <Text style={[typography.bodySm, styles.subtitle]}>{order.shopSummary}</Text>
                  </View>

                  <View style={styles.rightCol}>
                    <Text style={[typography.titleMd, typography.tabular, styles.title]}>
                      {formatRupees(order.amount)}
                    </Text>
                    <Text
                      style={[
                        typography.labelSm,
                        { color: isCancelled ? palette.error : palette.primary },
                      ]}
                    >
                      {order.paymentLabel}
                    </Text>
                  </View>
                </View>

                <View style={styles.footerRow}>
                  <Text style={[typography.bodySm, typography.tabular, styles.subtitle]}>
                    {order.metaLine}
                  </Text>
                  <Pressable onPress={() => setSelectedOrder(order)}>
                    <Text style={[typography.labelMd, styles.primaryText]}>Details →</Text>
                  </Pressable>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      <BottomSheetModal
        visible={Boolean(selectedOrder)}
        title={`Order ${selectedOrder?.orderNumber ?? ''}`}
        subtitle={selectedOrder?.shopSummary}
        onClose={() => setSelectedOrder(null)}
      >
        {selectedOrder ? (
          <View style={styles.modalBody}>
            <SheetDetailCard
              rows={[
                { label: 'Customer', value: selectedOrder.customerName },
                { label: 'Order Stage', value: selectedOrder.status },
                { label: 'Timeline', value: selectedOrder.metaLine, tabular: true },
                { label: 'Payment', value: selectedOrder.paymentLabel },
                {
                  label: 'Total Payable',
                  value: formatRupees(selectedOrder.amount),
                  tabular: true,
                  tone: 'primary',
                },
              ]}
            />
          </View>
        ) : null}
      </BottomSheetModal>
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
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  mt4: {
    marginTop: 4,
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
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  leftCol: {
    flex: 1,
  },
  codeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
  },
  rightCol: {
    alignItems: 'flex-end',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.gutterSm,
    borderTopWidth: 1,
    borderTopColor: palette.outlineVariant,
  },
  modalBody: {
    gap: spacing.gutterSm,
  },
});
