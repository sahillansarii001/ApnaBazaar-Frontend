import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MetricCard } from '@/components/cards/MetricCard';
import { AppIcon } from '@/components/common/AppIcon';
import { ProgressBar } from '@/components/common/ProgressBar';
import { SectionHeader } from '@/components/common/SectionHeader';
import { StatusBadge } from '@/components/common/StatusBadge';
import { stitchImages } from '@/constants/stitchImages';
import { VendorDashboardHeader } from '@/features/vendor/components/VendorDashboardHeader';
import { VendorLowStockAlertCard } from '@/features/vendor/components/VendorLowStockAlertCard';
import { VendorPendingOrderCard } from '@/features/vendor/components/VendorPendingOrderCard';
import { useVendorStore } from '@/store/vendorStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import { clampPercentage, formatRupees, formatUnitRate } from '@/utils/formatters';
import { RefreshableScrollView } from '@/components/common/RefreshableScrollView';
import { useWorkspaceRefresh } from '@/hooks/useWorkspaceRefresh';

export function VendorHomeScreen() {
  const router = useRouter();
  const isShopOpen = useVendorStore((state) => state.isShopOpen);
  const todaySales = useVendorStore((state) => state.todaySales);
  const orders = useVendorStore((state) => state.orders);
  const products = useVendorStore((state) => state.products);
  const deals = useVendorStore((state) => state.deals);
  const syncError = useVendorStore((state) => state.syncError);
  const toggleShopOpen = useVendorStore((state) => state.toggleShopOpen);
  const updateOrderStatus = useVendorStore((state) => state.updateOrderStatus);
  const rejectOrder = useVendorStore((state) => state.rejectOrder);

  const newOrdersCount = orders.filter((order) => order.status === 'new').length;
  const preparingCount = orders.filter((order) => order.status === 'preparing').length;
  const pendingOrdersCount = orders.filter(
    (order) => order.status === 'new' || order.status === 'preparing' || order.status === 'ready'
  ).length;
  const lowStockCount = products.filter((inventoryItem) => inventoryItem.isLowStock).length;
  const featuredDeal = deals[0];
  const latestOrder = orders.find((order) => order.status === 'new') ?? orders[0];
  const totalDealBuyers = deals.reduce((sum, deal) => sum + deal.participantsCount, 0);

  const { refreshing, onRefresh, isLoading } = useWorkspaceRefresh();


  return (
    <View style={styles.screenContainer}>
      <VendorDashboardHeader
        isShopOpen={isShopOpen}
        onToggleShopOpen={toggleShopOpen}
      />

      <RefreshableScrollView refreshing={refreshing} onRefresh={onRefresh} isLoading={isLoading}
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {syncError ? (
          <View style={styles.errorBanner}>
            <AppIcon name="warning" size={18} color={palette.onErrorContainer} />
            <Text style={[typography.bodySm, styles.errorText]}>{syncError}</Text>
          </View>
        ) : null}

        <View style={styles.kpiGrid}>
          <View style={styles.kpiRow}>
            <MetricCard
              label="TODAY'S SALES"
              value={formatRupees(todaySales)}
              subtitle="Today"
              subtitleColor={palette.primary}
              onPress={() => router.push('/(vendor)/earnings')}
            />
            <MetricCard
              label="NEW ORDERS"
              value={String(newOrdersCount)}
              trailingSlot={<StatusBadge label="Accept now" tone="accent" />}
              onPress={() => router.push('/(vendor)/orders')}
            />
          </View>
          <View style={styles.kpiRow}>
            <MetricCard
              label="PENDING ORDERS"
              value={String(pendingOrdersCount)}
              subtitle={`${preparingCount} preparing`}
              onPress={() => router.push('/(vendor)/orders')}
            />
            <MetricCard
              label="GROUP DEALS"
              value={`${deals.length} Live`}
              valueColor={palette.primary}
              subtitle={`${totalDealBuyers} ${totalDealBuyers === 1 ? 'buyer' : 'buyers'}`}
              onPress={() => router.push('/(vendor)/group-deals')}
            />
          </View>
        </View>

        <Pressable
          onPress={() => router.push('/(vendor)/bulk-orders')}
          style={styles.bulkOrderCard}
        >
          <View style={styles.bulkOrderIcon}>
            <AppIcon name="local_shipping" size={22} color={palette.primary} />
          </View>
          <View style={styles.bulkOrderCopy}>
            <Text style={[typography.titleMd, styles.titleText]}>Building Bulk Orders</Text>
            <Text style={[typography.bodySm, styles.subtitleText]}>
              Accept building group orders and deliver them directly.
            </Text>
          </View>
          <AppIcon name="chevron_right" size={22} color={palette.onSurfaceVariant} />
        </Pressable>

        {featuredDeal ? (
          <View style={styles.sectionBlock}>
            <SectionHeader
              title="Active Group Deal"
              actionLabel="All deals"
              onActionPress={() => router.push('/(vendor)/group-deals')}
            />
            <View style={styles.dealProgressCard}>
              <View style={styles.dealRow}>
                <Image
                  source={stitchImages[featuredDeal.imageKey]}
                  style={styles.dealThumbnail}
                  contentFit="cover"
                />
                <View style={styles.dealMetadata}>
                  <View style={styles.dealMetaHeader}>
                    <Text style={[typography.labelLg, styles.titleText]} numberOfLines={1}>
                      {featuredDeal.productTitle}
                    </Text>
                    <StatusBadge label={featuredDeal.timeRemainingText ?? 'Active'} tone="accent" />
                  </View>
                  <Text style={[typography.bodySm, typography.tabular, styles.subtitleText]}>
                    {featuredDeal.currentQuantity} {featuredDeal.unitLabel} /{' '}
                    {featuredDeal.targetQuantity} {featuredDeal.unitLabel} •{' '}
                    {featuredDeal.participantsCount}{' '}
                    {featuredDeal.participantsCount === 1 ? 'buyer' : 'buyers'} •{' '}
                    {formatUnitRate(featuredDeal.currentPrice, featuredDeal.unitLabel)}
                  </Text>
                </View>
              </View>
              <ProgressBar
                progressPercent={clampPercentage(
                  featuredDeal.currentQuantity,
                  featuredDeal.targetQuantity
                )}
                height={8}
              />
            </View>
          </View>
        ) : null}

        {latestOrder ? (
          <VendorPendingOrderCard
            order={latestOrder}
            onViewAllOrders={() => router.push('/(vendor)/orders')}
            onRejectOrder={rejectOrder}
            onUpdateStatus={updateOrderStatus}
          />
        ) : null}

        <VendorLowStockAlertCard
          lowStockCount={lowStockCount}
          onPress={() => router.push('/(vendor)/products')}
        />
      </RefreshableScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screenContainer: {
    flex: 1,
    backgroundColor: palette.background,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.pageMargin,
    gap: spacing.section,
    paddingBottom: spacing.gutterXl,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
    backgroundColor: palette.errorContainer,
    borderRadius: radii.md,
    padding: spacing.gutterMd,
  },
  errorText: {
    flex: 1,
    color: palette.onErrorContainer,
  },
  kpiGrid: {
    gap: spacing.gutterSm,
  },
  kpiRow: {
    flexDirection: 'row',
    gap: spacing.gutterSm,
  },
  sectionBlock: {
    gap: spacing.gutterSm,
  },
  bulkOrderCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterMd,
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    ...cardElevation,
  },
  bulkOrderIcon: {
    width: 44,
    height: 44,
    borderRadius: radii.full,
    backgroundColor: palette.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bulkOrderCopy: {
    flex: 1,
    gap: 2,
  },
  dealProgressCard: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    gap: spacing.gutterSm,
    ...cardElevation,
  },
  dealRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterMd,
  },
  dealThumbnail: {
    width: 56,
    height: 56,
    borderRadius: radii.default,
  },
  dealMetadata: {
    flex: 1,
    gap: 3,
    minWidth: 0,
  },
  dealMetaHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterXs,
  },
  titleText: {
    color: palette.onSurface,
  },
  subtitleText: {
    color: palette.onSurfaceVariant,
  },
});
