import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ActionButton } from '@/components/buttons/ActionButton';
import { EmptyState } from '@/components/common/EmptyState';
import { StatusBadge } from '@/components/common/StatusBadge';
import { FilterChipRow } from '@/components/forms/FilterChipRow';
import { SearchField } from '@/components/forms/SearchField';
import { useCustomerStore } from '@/store/customerStore';
import { useSessionStore } from '@/store/sessionStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import { formatRupees } from '@/utils/formatters';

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

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDateSort, setSelectedDateSort] = useState('latest');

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

      <ScrollView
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
          filteredOrders.map((order) => (
            <View key={order.id} style={styles.card}>
              <View style={styles.topRow}>
                <View style={styles.codeGroup}>
                  <Text style={[typography.monoMd, styles.primaryText]}>{order.orderNumber}</Text>
                  {order.isGroupOrder ? <StatusBadge label="Group Deal" tone="primary" /> : null}
                </View>
                <StatusBadge
                  label={order.status}
                  tone={order.status === 'Delivered' ? 'soft' : 'accent'}
                  pill
                />
              </View>

              <View>
                <Text style={[typography.titleMd, styles.title]}>{order.shopSummary}</Text>
                <Text style={[typography.bodySm, styles.subtitle]}>{order.itemsSummary}</Text>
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
                <ActionButton
                  label="Reorder"
                  variant="soft"
                  compact
                  onPress={async () => {
                    await reorderLastOrder(order.id);
                    router.push('/(customer)/cart');
                  }}
                />
              </View>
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
});
