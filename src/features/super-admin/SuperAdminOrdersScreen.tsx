import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { EmptyState } from '@/components/common/EmptyState';
import { StatusBadge } from '@/components/common/StatusBadge';
import { FilterChipRow } from '@/components/forms/FilterChipRow';
import { SuperAdminOrderDetailModal } from '@/features/super-admin/components/SuperAdminOrderDetailModal';
import { useSuperAdminStore } from '@/store/superAdminStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { PlatformOrderRecord } from '@/types/domain';
import { formatRupees } from '@/utils/formatters';
import { RefreshableScrollView } from '@/components/common/RefreshableScrollView';
import { useWorkspaceRefresh } from '@/hooks/useWorkspaceRefresh';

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

  const vendorsCount = platformStats?.vendorsCount ?? 0;
  const totalOrders = platformStats?.totalOrders ?? orders.length;

  const visibleOrders = useMemo(() => {
    if (statusFilter === 'All') return orders;
    return orders.filter((orderRecord) => orderRecord.status === statusFilter);
  }, [orders, statusFilter]);

  const { refreshing, onRefresh, isLoading } = useWorkspaceRefresh();


  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 10) }]}>
        <View style={styles.headerTop}>
          <View>
            <Text style={[typography.titleLg, styles.title]}>Global Orders</Text>
            <Text style={[typography.bodySm, typography.tabular, styles.subtitle]}>
              {`${totalOrders.toLocaleString('en-IN')} ${totalOrders === 1 ? 'order' : 'orders'} across ${vendorsCount} ${vendorsCount === 1 ? 'shop' : 'shops'}`}
            </Text>
          </View>
          <StatusBadge label="Live" tone="soft" pill />
        </View>

        <FilterChipRow
          options={ORDER_STATUS_CHIPS}
          selectedId={statusFilter}
          onSelect={setStatusFilter}
        />
      </View>

      <RefreshableScrollView refreshing={refreshing} onRefresh={onRefresh} isLoading={isLoading}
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
                    {order.buildingName ? (
                      <Text style={[typography.bodySm, styles.subtitle]} numberOfLines={1}>
                        {order.flatLabel
                          ? `${order.buildingName} • ${order.flatLabel}`
                          : order.buildingName}
                      </Text>
                    ) : null}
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
      </RefreshableScrollView>

      <SuperAdminOrderDetailModal
        order={selectedOrder}
        onClose={() => setSelectedOrder(null)}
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
});
