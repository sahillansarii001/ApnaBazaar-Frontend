import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ActionButton } from '@/components/buttons/ActionButton';
import { BarChartCard } from '@/components/cards/BarChartCard';
import { MetricCard } from '@/components/cards/MetricCard';
import { AppIcon } from '@/components/common/AppIcon';
import { ProgressBar } from '@/components/common/ProgressBar';
import { SectionHeader } from '@/components/common/SectionHeader';
import { StatusBadge } from '@/components/common/StatusBadge';
import { BottomSheetModal } from '@/components/modals/BottomSheetModal';
import { stitchImages } from '@/constants/stitchImages';
import { VendorDashboardHeader } from '@/features/vendor/components/VendorDashboardHeader';
import { VendorLowStockAlertCard } from '@/features/vendor/components/VendorLowStockAlertCard';
import { VendorPendingOrderCard } from '@/features/vendor/components/VendorPendingOrderCard';
import { useSessionStore } from '@/store/sessionStore';
import { useVendorStore } from '@/store/vendorStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import { clampPercentage, formatRupees, formatUnitRate } from '@/utils/formatters';

export function VendorHomeScreen() {
  const router = useRouter();
  const session = useSessionStore((state) => state.session);
  const isShopOpen = useVendorStore((state) => state.isShopOpen);
  const todaySales = useVendorStore((state) => state.todaySales);
  const orders = useVendorStore((state) => state.orders);
  const products = useVendorStore((state) => state.products);
  const deals = useVendorStore((state) => state.deals);
  const hourlySales = useVendorStore((state) => state.hourlySales);
  const toggleShopOpen = useVendorStore((state) => state.toggleShopOpen);
  const updateOrderStatus = useVendorStore((state) => state.updateOrderStatus);
  const rejectOrder = useVendorStore((state) => state.rejectOrder);

  const [isAlertsSheetOpen, setIsAlertsSheetOpen] = useState(false);

  const newOrdersCount = orders.filter((order) => order.status === 'new').length;
  const preparingCount = orders.filter((order) => order.status === 'preparing').length;
  const pendingOrdersCount = orders.filter(
    (order) => order.status === 'new' || order.status === 'preparing' || order.status === 'ready'
  ).length;
  const lowStockCount = products.filter((inventoryItem) => inventoryItem.isLowStock).length;
  const featuredDeal = deals[0];
  const latestOrder = orders.find((order) => order.status === 'new') ?? orders[0];

  return (
    <View style={styles.screenContainer}>
      <VendorDashboardHeader
        isShopOpen={isShopOpen}
        onToggleShopOpen={toggleShopOpen}
        onOpenNotifications={() => setIsAlertsSheetOpen(true)}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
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
              subtitle={`${deals.reduce((sum, deal) => sum + deal.participantsCount, 0)} buyers`}
              onPress={() => router.push('/(vendor)/group-deals')}
            />
          </View>
        </View>

        {hourlySales.length > 0 ? (
          <BarChartCard
            title="Today's Sales Trend"
            subtitle="Individual vs. Group Orders"
            bars={hourlySales.map((barPoint) => ({
              label: barPoint.label,
              heightPercent: barPoint.value,
              color: barPoint.color,
            }))}
            rightSlot={
              <Pressable onPress={() => router.push('/(vendor)/earnings')}>
                <Text style={[typography.labelMd, styles.primaryText]}>Earnings →</Text>
              </Pressable>
            }
          />
        ) : null}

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
                    {featuredDeal.participantsCount} buyers •{' '}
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
      </ScrollView>

      <BottomSheetModal
        visible={isAlertsSheetOpen}
        title="Shop Notifications"
        subtitle={`${session?.fullName ?? 'Vendor'} • Live order alerts`}
        onClose={() => setIsAlertsSheetOpen(false)}
      >
        <View style={styles.noticeBox}>
          <View style={styles.noticeIconBox}>
            <AppIcon name="notifications_active" size={20} color={palette.primary} />
          </View>
          <View style={styles.noticeCopy}>
            <Text style={[typography.labelMd, styles.titleText]}>
              {newOrdersCount} new {newOrdersCount === 1 ? 'order' : 'orders'} waiting for acceptance
            </Text>
            <Text style={[typography.bodySm, styles.subtitleText]}>
              {latestOrder
                ? `Order ${latestOrder.orderNumber} (${latestOrder.itemsLine}).`
                : 'All current customer orders have been processed.'}
            </Text>
          </View>
        </View>
        {latestOrder ? (
          <ActionButton
            label="View All Orders"
            onPress={() => {
              setIsAlertsSheetOpen(false);
              router.push('/(vendor)/orders');
            }}
          />
        ) : null}
      </BottomSheetModal>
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
  primaryText: {
    color: palette.primary,
  },
  noticeBox: {
    backgroundColor: palette.surfaceContainerLow,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.gutterSm,
  },
  noticeIconBox: {
    width: 36,
    height: 36,
    borderRadius: radii.md,
    backgroundColor: palette.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noticeCopy: {
    flex: 1,
    gap: 4,
  },
});
