import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ActionButton } from '@/components/buttons/ActionButton';
import { EmptyState } from '@/components/common/EmptyState';
import { RefreshableScrollView } from '@/components/common/RefreshableScrollView';
import { StatusBadge, type BadgeTone } from '@/components/common/StatusBadge';
import { vendorService } from '@/services/vendorService';
import { useSessionStore } from '@/store/sessionStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { BuildingBulkOrder } from '@/types/domain';
import { formatRupees } from '@/utils/formatters';

const STATUS_TONES: Record<string, BadgeTone> = {
  OPEN: 'accent',
  ACCEPTED: 'primary',
  OUT_FOR_DELIVERY: 'primary',
  DELIVERED: 'soft',
};

function formatStatus(status: string) {
  if (status === 'OUT_FOR_DELIVERY') return 'Out for Delivery';
  return status.charAt(0) + status.slice(1).toLowerCase();
}

export function VendorBulkOrdersScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const token = useSessionStore((state) => state.session?.token);
  const [available, setAvailable] = useState<BuildingBulkOrder[]>([]);
  const [mine, setMine] = useState<BuildingBulkOrder[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [actingId, setActingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setError(null);
    try {
      const result = await vendorService.fetchBulkOrders(token);
      setAvailable(result.available);
      setMine(result.mine);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load bulk orders');
    }
  }, [token]);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      void loadData().finally(() => setLoading(false));
    }, [loadData])
  );

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleAccept = async (bulkOrderId: string) => {
    setActingId(bulkOrderId);
    setError(null);
    try {
      await vendorService.acceptBulkOrder(bulkOrderId, token);
      await loadData();
    } catch (acceptError) {
      setError(
        acceptError instanceof Error ? acceptError.message : 'Unable to accept bulk order'
      );
    } finally {
      setActingId(null);
    }
  };

  const handleUpdateStatus = async (
    bulkOrderId: string,
    status: 'OUT_FOR_DELIVERY' | 'DELIVERED'
  ) => {
    setActingId(bulkOrderId);
    setError(null);
    try {
      await vendorService.updateBulkOrderStatus(bulkOrderId, status, token);
      await loadData();
    } catch (updateError) {
      setError(
        updateError instanceof Error ? updateError.message : 'Unable to update bulk order'
      );
    } finally {
      setActingId(null);
    }
  };

  const renderOrder = (order: BuildingBulkOrder, isMine: boolean) => (
    <View key={order.id} style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.cardTitleBlock}>
          <Text style={[typography.monoMd, styles.primaryText]}>
            {order.bulkOrderNumber}
          </Text>
          <Text style={[typography.labelMd, styles.title]} numberOfLines={1}>
            {order.quantity} × {order.productName}
          </Text>
        </View>
        <StatusBadge
          label={formatStatus(order.status)}
          tone={STATUS_TONES[order.status] ?? 'neutral'}
          pill
        />
      </View>

      <Text style={[typography.bodySm, styles.subtitle]}>
        {order.buildingName} • {order.participants.length}{' '}
        {order.participants.length === 1 ? 'resident' : 'residents'}
      </Text>
      <Text style={[typography.bodySm, styles.subtitle]}>
        {order.quantity} × {order.packLabel} • Earn {formatRupees(order.totalAmount)}
      </Text>

      {order.participants.length > 0 ? (
        <View style={styles.participantsBox}>
          {order.participants.map((participant) => (
            <Text
              key={`${order.id}-${participant.userId}`}
              style={[typography.bodySm, styles.subtitle]}
            >
              {participant.name} ({participant.flatLabel}) • {participant.quantity} ×{' '}
              {order.productName} {order.packLabel} •{' '}
              {formatRupees(participant.quantity * order.unitPrice)}
            </Text>
          ))}
        </View>
      ) : null}

      {!isMine && order.status === 'OPEN' ? (
        <ActionButton
          label={actingId === order.id ? 'Accepting...' : 'Accept Bulk Order'}
          loading={actingId === order.id}
          disabled={actingId !== null}
          onPress={() => void handleAccept(order.id)}
        />
      ) : null}

      {isMine && order.status === 'ACCEPTED' ? (
        <ActionButton
          label={actingId === order.id ? 'Updating...' : 'Mark Out for Delivery'}
          loading={actingId === order.id}
          disabled={actingId !== null}
          onPress={() => void handleUpdateStatus(order.id, 'OUT_FOR_DELIVERY')}
        />
      ) : null}

      {isMine && order.status === 'OUT_FOR_DELIVERY' ? (
        <ActionButton
          label={actingId === order.id ? 'Updating...' : 'Mark Delivered'}
          loading={actingId === order.id}
          disabled={actingId !== null}
          onPress={() => void handleUpdateStatus(order.id, 'DELIVERED')}
        />
      ) : null}
    </View>
  );

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 10) }]}>
        <Text style={[typography.headlineMd, styles.title]}>Building Bulk Orders</Text>
        <Text style={[typography.bodySm, styles.subtitle]}>
          Accept a building order. The first vendor to accept delivers it.
        </Text>
      </View>

      <RefreshableScrollView
        refreshing={refreshing}
        onRefresh={handleRefresh}
        isLoading={loading}
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {error ? (
          <View style={styles.errorBanner}>
            <Text style={[typography.bodySm, styles.errorText]}>{error}</Text>
          </View>
        ) : null}

        <Text style={[typography.titleMd, styles.sectionTitle]}>Available Orders</Text>
        {available.length === 0 ? (
          <EmptyState
            icon="local_shipping"
            title="No open bulk orders"
            description="New building group orders will appear here for you to accept."
            actionLabel="Back"
            onActionPress={() => router.back()}
          />
        ) : (
          available.map((order) => renderOrder(order, false))
        )}

        <Text style={[typography.titleMd, styles.sectionTitle]}>My Bulk Orders</Text>
        {mine.length === 0 ? (
          <Text style={[typography.bodySm, styles.subtitle]}>
            You have not accepted any bulk orders yet.
          </Text>
        ) : (
          mine.map((order) => renderOrder(order, true))
        )}
      </RefreshableScrollView>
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
    gap: 2,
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
  sectionTitle: {
    color: palette.onSurface,
  },
  card: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    gap: spacing.gutterSm,
    ...cardElevation,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  cardTitleBlock: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  participantsBox: {
    backgroundColor: palette.surfaceContainerLow,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.md,
    padding: spacing.gutterSm,
    gap: 2,
  },
  errorBanner: {
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: palette.error,
    backgroundColor: palette.errorContainer,
    padding: spacing.gutterSm,
  },
  errorText: {
    color: palette.onErrorContainer,
  },
});
