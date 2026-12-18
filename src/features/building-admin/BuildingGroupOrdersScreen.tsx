import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ActionButton } from '@/components/buttons/ActionButton';
import { EmptyState } from '@/components/common/EmptyState';
import { RefreshableScrollView } from '@/components/common/RefreshableScrollView';
import { StatusBadge, type BadgeTone } from '@/components/common/StatusBadge';
import { buildingAdminService } from '@/services/buildingAdminService';
import { useSessionStore } from '@/store/sessionStore';
import { useBuildingAdminStore } from '@/store/buildingAdminStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { BuildingBulkOrder, GroupDeal } from '@/types/domain';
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

export function BuildingGroupOrdersScreen() {
  const insets = useSafeAreaInsets();
  const token = useSessionStore((state) => state.session?.token);
  const buildingName = useBuildingAdminStore((state) => state.buildingName);
  const [deals, setDeals] = useState<GroupDeal[]>([]);
  const [bulkOrders, setBulkOrders] = useState<BuildingBulkOrder[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [placingId, setPlacingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setError(null);
    try {
      const [campaigns, orders] = await Promise.all([
        buildingAdminService.fetchBuildingGroupDeals(token),
        buildingAdminService.fetchBuildingBulkOrders(token),
      ]);
      const activeCampaigns = campaigns.filter(
        (campaign) => campaign.status !== 'COMPLETED' && campaign.status !== 'CANCELLED'
      );
      setDeals(activeCampaigns);
      setBulkOrders(orders);
    } catch (loadError) {
      setError(
        loadError instanceof Error ? loadError.message : 'Unable to load group orders'
      );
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

  const handlePlaceOrder = async (campaignId: string) => {
    setPlacingId(campaignId);
    setError(null);
    try {
      await buildingAdminService.placeBuildingGroupOrder(campaignId, token);
      await loadData();
    } catch (placeError) {
      setError(
        placeError instanceof Error ? placeError.message : 'Unable to place group order'
      );
    } finally {
      setPlacingId(null);
    }
  };

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 10) }]}>
        <Text style={[typography.headlineMd, styles.title]}>Group Orders</Text>
        <Text style={[typography.bodySm, styles.subtitle]}>
          {buildingName || 'Your building'} • Place the final order after residents join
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

        <Text style={[typography.titleMd, styles.sectionTitle]}>Active Group Campaigns</Text>
        {deals.length === 0 ? (
          <EmptyState
            icon="groups"
            title="No active group campaigns"
            description="When residents start a group deal for your building, it will appear here. Place the final order after residents finish adding their items."
          />
        ) : (
          deals.map((deal) => {
            const finishedCount =
              deal.finishedParticipantsCount ??
              deal.participants.filter((participant) => participant.isOrderDone).length;
            const allDone =
              deal.allParticipantsDone ??
              (deal.participants.length > 0 &&
                deal.participants.every((participant) => participant.isOrderDone));
            return (
            <View key={deal.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={styles.cardTitleBlock}>
                  <Text style={[typography.labelMd, styles.title]} numberOfLines={1}>
                    {deal.productTitle}
                  </Text>
                  <Text style={[typography.bodySm, styles.subtitle]}>
                    {deal.campaignCode} • {deal.shopName}
                  </Text>
                </View>
                <StatusBadge label={deal.status ?? 'ACTIVE'} tone="accent" pill />
              </View>
              <Text style={[typography.bodySm, styles.subtitle]}>
                {deal.currentQuantity} {deal.unitLabel} combined • {deal.participantsCount}{' '}
                {deal.participantsCount === 1 ? 'participant' : 'participants'} • target{' '}
                {deal.targetQuantity} {deal.unitLabel}
              </Text>
              <View style={styles.priceRow}>
                <Text style={[typography.labelMd, styles.primaryText]}>
                  {formatRupees(deal.currentPrice)}/{deal.unitLabel}
                </Text>
                <Text style={[typography.bodySm, styles.subtitle]}>
                  Total {formatRupees(deal.currentPrice * deal.currentQuantity)}
                </Text>
              </View>
              <Text style={[typography.bodySm, styles.subtitle]}>
                {`${finishedCount} of ${deal.participantsCount} ${
                  deal.participantsCount === 1 ? 'resident' : 'residents'
                } finished adding items`}
              </Text>
              {deal.participants.map((participant) => (
                <Text
                  key={`${deal.id}-${participant.id}`}
                  style={[typography.bodySm, styles.subtitle]}
                >
                  {participant.name} ({participant.flatLabel}) • {participant.quantity}{' '}
                  {deal.unitLabel} •{' '}
                  {participant.isOrderDone ? 'Done adding' : 'Still adding'}
                </Text>
              ))}
              <ActionButton
                label={
                  placingId === deal.id
                    ? 'Placing Order...'
                    : !allDone
                      ? `Waiting for residents (${finishedCount}/${deal.participantsCount})`
                      : 'Place Group Order'
                }
                loading={placingId === deal.id}
                disabled={placingId !== null || !allDone}
                onPress={() => void handlePlaceOrder(deal.id)}
              />
            </View>
            );
          })
        )}

        <Text style={[typography.titleMd, styles.sectionTitle]}>Building Bulk Orders</Text>
        {bulkOrders.length === 0 ? (
          <Text style={[typography.bodySm, styles.subtitle]}>
            No bulk orders placed yet.
          </Text>
        ) : (
          bulkOrders.map((order) => (
            <View key={order.id} style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={styles.cardTitleBlock}>
                  <Text style={[typography.monoMd, styles.primaryText]}>
                    {order.bulkOrderNumber}
                  </Text>
                  <Text style={[typography.labelMd, styles.title]}>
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
                {order.participants.length}{' '}
                {order.participants.length === 1 ? 'resident' : 'residents'} •{' '}
                {order.packLabel}
              </Text>
              <Text style={[typography.bodySm, styles.subtitle]}>
                Total {formatRupees(order.totalAmount)} • Payment {order.paymentStatus}
              </Text>
            </View>
          ))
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
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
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
