import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ActionButton } from '@/components/ActionButton';
import { EmptyState } from '@/components/EmptyState';
import { FilterChipRow } from '@/components/FilterChipRow';
import { StatusBadge } from '@/components/StatusBadge';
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
  const [selectedTab, setSelectedTab] = useState<'all' | VendorOrderStatus>('all');

  const newCount = orders.filter((o) => o.status === 'new').length;
  const prepCount = orders.filter((o) => o.status === 'preparing').length;
  const readyCount = orders.filter((o) => o.status === 'ready').length;
  const doneCount = orders.filter((o) => o.status === 'done').length;

  const tabs = [
    { id: 'all', label: `New (${newCount + 2})` },
    { id: 'preparing', label: `Preparing (${prepCount + 2})` },
    { id: 'ready', label: `Ready (${readyCount + 1})` },
    { id: 'done', label: `Done (${doneCount + 32})` },
  ];

  const visibleOrders = useMemo(() => {
    if (selectedTab === 'all') return orders;
    return orders.filter((order) => order.status === selectedTab);
  }, [orders, selectedTab]);

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 10) }]}>
        <View style={styles.headerTop}>
          <View>
            <Text style={[typography.headlineMd, styles.title]}>Orders</Text>
            <Text style={[typography.bodySm, styles.subtitle]}>
              Sharma Grocery • {orders.length + 9} active today
            </Text>
          </View>
          <StatusBadge label={`${newCount} New`} tone="accent" pill />
        </View>

        <FilterChipRow
          options={tabs}
          selectedId={selectedTab}
          onSelect={(id) => setSelectedTab(id as 'all' | VendorOrderStatus)}
          equalWidthGrid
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
            title="No orders in this stage"
            description="Orders move automatically as you accept, pack, and mark them ready."
          />
        ) : (
          visibleOrders.map((order) => (
            <View key={order.id} style={styles.card}>
              <View style={styles.cardTop}>
                <View style={styles.cardLeft}>
                  <View style={styles.codeRow}>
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
                  <Text style={[typography.titleMd, styles.title]}>{order.customerName}</Text>
                  <Text style={[typography.bodySm, typography.tabular, styles.subtitle]}>
                    {order.summaryText}
                  </Text>
                </View>

                <View style={styles.priceCol}>
                  <Text style={[typography.titleLg, typography.tabular, styles.title]}>
                    {formatRupees(order.amount)}
                  </Text>
                  <Text style={[typography.labelSm, styles.primaryText]}>
                    {order.paymentStatus}
                  </Text>
                </View>
              </View>

              <View style={styles.itemsBox}>
                <Text style={[typography.bodySm, styles.title]}>{order.itemsLine}</Text>
                <Text style={[typography.bodySm, styles.subtitle]}>{order.addressLine}</Text>
              </View>

              {order.status === 'new' ? (
                <View style={styles.btnGrid}>
                  <ActionButton
                    label="Reject"
                    variant="destructive"
                    compact
                    onPress={() => rejectOrder(order.id)}
                    style={styles.flexBtn}
                  />
                  <ActionButton
                    label="Accept Order"
                    variant="primary"
                    compact
                    onPress={() => updateOrderStatus(order.id, 'preparing')}
                    style={styles.flexBtn}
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
    gap: spacing.gutterMd,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  cardTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  cardLeft: {
    flex: 1,
    gap: 2,
  },
  codeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterXs,
  },
  priceCol: {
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
  btnGrid: {
    flexDirection: 'row',
    gap: spacing.gutterSm,
    paddingTop: spacing.gutterXs,
  },
  flexBtn: {
    flex: 1,
  },
});
