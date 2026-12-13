import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ActionButton } from '@/components/ActionButton';
import { AppIcon } from '@/components/AppIcon';
import { BarChartCard } from '@/components/BarChartCard';
import { BottomSheetModal } from '@/components/BottomSheetModal';
import { MetricCard } from '@/components/MetricCard';
import { ProgressBar } from '@/components/ProgressBar';
import { IconCircleButton } from '@/components/ScreenHeader';
import { StatusBadge } from '@/components/StatusBadge';
import { stitchImages } from '@/constants/stitchImages';
import { useVendorStore } from '@/store/vendorStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import { clampPercentage, formatRupees } from '@/utils/formatters';

export function VendorHomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const isShopOpen = useVendorStore((state) => state.isShopOpen);
  const todaySales = useVendorStore((state) => state.todaySales);
  const orders = useVendorStore((state) => state.orders);
  const products = useVendorStore((state) => state.products);
  const deals = useVendorStore((state) => state.deals);
  const hourlySales = useVendorStore((state) => state.hourlySales);
  const toggleShopOpen = useVendorStore((state) => state.toggleShopOpen);
  const updateOrderStatus = useVendorStore((state) => state.updateOrderStatus);
  const rejectOrder = useVendorStore((state) => state.rejectOrder);

  const [alertsOpen, setAlertsOpen] = useState(false);

  const newOrdersCount = orders.filter((item) => item.status === 'new').length;
  const preparingCount = orders.filter((item) => item.status === 'preparing').length;
  const pendingCount = orders.filter(
    (item) => item.status === 'new' || item.status === 'preparing' || item.status === 'ready'
  ).length;
  const lowStockCount = products.filter((item) => item.isLowStock).length;
  const activeDeal = deals[0];
  const recentNewOrder = orders.find((item) => item.status === 'new') ?? orders[0];

  return (
    <View style={styles.screen}>
      {/* Mobile Vendor Header */}
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 10) }]}>
        <View style={styles.headerLeft}>
          <Image
            source={stitchImages.sharmaGrocery}
            style={styles.avatar}
            contentFit="cover"
          />
          <View style={styles.shopTitleBlock}>
            <Text style={[typography.bodySm, styles.subtitle]}>Good Morning!</Text>
            <Text style={[typography.titleMd, styles.title]} numberOfLines={1}>
              Sharma Grocery
            </Text>
          </View>
        </View>

        <View style={styles.headerRight}>
          <Pressable onPress={toggleShopOpen} style={styles.shopToggleBtn}>
            <View
              style={[
                styles.statusDot,
                { backgroundColor: isShopOpen ? palette.secondary : palette.error },
              ]}
            />
            <Text
              style={[
                typography.labelSm,
                { color: isShopOpen ? palette.primary : palette.error },
              ]}
            >
              {isShopOpen ? 'Open' : 'Closed'}
            </Text>
          </Pressable>
          <IconCircleButton
            icon="notifications"
            onPress={() => setAlertsOpen(true)}
            accessibilityLabel="Notifications"
            showDot
          />
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* 2x2 Mobile KPI Grid */}
        <View style={styles.kpiGrid}>
          <View style={styles.kpiRow}>
            <MetricCard
              label="TODAY'S SALES"
              value={formatRupees(todaySales)}
              subtitle="+14.2% today"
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
              value={String(pendingCount)}
              subtitle={`${preparingCount} preparing`}
              onPress={() => router.push('/(vendor)/orders')}
            />
            <MetricCard
              label="GROUP DEALS"
              value={`${deals.length + 1} Live`}
              valueColor={palette.primary}
              subtitle="38 buyers"
              onPress={() => router.push('/(vendor)/group-deals')}
            />
          </View>
        </View>

        {/* Today's Sales Compact Chart */}
        <BarChartCard
          title="Today's Sales Trend"
          subtitle="Individual vs. Group Orders"
          bars={hourlySales.map((bar) => ({
            label: bar.label,
            heightPercent: bar.value,
            color: bar.color,
          }))}
          rightSlot={
            <Pressable onPress={() => router.push('/(vendor)/earnings')}>
              <Text style={[typography.labelMd, styles.primaryText]}>Earnings →</Text>
            </Pressable>
          }
        />

        {/* Active Group Deal Progress */}
        {activeDeal ? (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[typography.titleMd, styles.title]}>Active Group Deal</Text>
              <Pressable onPress={() => router.push('/(vendor)/group-deals')}>
                <Text style={[typography.labelMd, styles.primaryText]}>All deals</Text>
              </Pressable>
            </View>
            <View style={styles.card}>
              <View style={styles.dealRow}>
                <Image
                  source={stitchImages[activeDeal.imageKey]}
                  style={styles.dealThumb}
                  contentFit="cover"
                />
                <View style={styles.dealMeta}>
                  <View style={styles.dealMetaHeader}>
                    <Text style={[typography.labelLg, styles.title]} numberOfLines={1}>
                      {activeDeal.productTitle}
                    </Text>
                    <StatusBadge label="03h 42m" tone="accent" />
                  </View>
                  <Text style={[typography.bodySm, typography.tabular, styles.subtitle]}>
                    {activeDeal.currentQuantity} {activeDeal.unitLabel} / {activeDeal.targetQuantity}{' '}
                    {activeDeal.unitLabel} • {activeDeal.participantsCount} buyers • ₹
                    {activeDeal.currentPrice}/{activeDeal.unitLabel}
                  </Text>
                </View>
              </View>
              <ProgressBar
                progressPercent={clampPercentage(
                  activeDeal.currentQuantity,
                  activeDeal.targetQuantity
                )}
                height={8}
              />
            </View>
          </View>
        ) : null}

        {/* Recent Order Action Card */}
        {recentNewOrder ? (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[typography.titleMd, styles.title]}>Recent Orders</Text>
              <Pressable onPress={() => router.push('/(vendor)/orders')}>
                <Text style={[typography.labelMd, styles.primaryText]}>View all</Text>
              </Pressable>
            </View>
            <View style={styles.card}>
              <View style={styles.orderHeader}>
                <View>
                  <Text style={[typography.monoMd, styles.primaryText]}>
                    {recentNewOrder.orderNumber}
                  </Text>
                  <Text style={[typography.labelLg, styles.title]}>
                    {recentNewOrder.customerName}
                  </Text>
                  <Text style={[typography.bodySm, typography.tabular, styles.subtitle]}>
                    {recentNewOrder.summaryText} • {recentNewOrder.paymentStatus}
                  </Text>
                </View>
                <View style={styles.orderPriceCol}>
                  <Text style={[typography.titleMd, typography.tabular, styles.title]}>
                    {formatRupees(recentNewOrder.amount)}
                  </Text>
                  <Text style={[typography.labelSm, styles.accentLabelText]}>
                    {recentNewOrder.status === 'new' ? 'New Order' : recentNewOrder.status}
                  </Text>
                </View>
              </View>

              {recentNewOrder.status === 'new' ? (
                <View style={styles.orderBtnsRow}>
                  <ActionButton
                    label="Reject"
                    variant="destructive"
                    compact
                    onPress={() => rejectOrder(recentNewOrder.id)}
                    style={styles.flexBtn}
                  />
                  <ActionButton
                    label="Accept Order"
                    variant="primary"
                    compact
                    onPress={() => updateOrderStatus(recentNewOrder.id, 'preparing')}
                    style={styles.flexBtn}
                  />
                </View>
              ) : null}
            </View>
          </View>
        ) : null}

        {/* Low-Stock Alert */}
        <Pressable
          onPress={() => router.push('/(vendor)/products')}
          style={styles.lowStockAlert}
        >
          <View style={styles.lowStockLeft}>
            <AppIcon name="warning" size={22} color={palette.onAccentContainer} />
            <View style={styles.lowStockTextWrap}>
              <Text style={[typography.labelLg, styles.accentAlertTitle]}>
                {lowStockCount + 3} Low-Stock Items
              </Text>
              <Text style={[typography.bodySm, styles.accentAlertSub]}>
                Fortune Oil (6 left), Tata Salt (12 left)
              </Text>
            </View>
          </View>
          <Text style={[typography.labelMd, styles.updateLink]}>Update</Text>
        </Pressable>
      </ScrollView>

      <BottomSheetModal
        visible={alertsOpen}
        title="Shop Notifications"
        subtitle="Sharma Grocery • Live order alerts"
        onClose={() => setAlertsOpen(false)}
      >
        <View style={styles.noticeBox}>
          <Text style={[typography.labelMd, styles.title]}>
            {newOrdersCount} new order(s) waiting for acceptance
          </Text>
          <Text style={[typography.bodySm, styles.subtitle]}>
            Order #AB-8492 includes Group Deal Basmati Rice (5 kg).
          </Text>
        </View>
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
    flex: 1,
    minWidth: 0,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
  },
  shopTitleBlock: {
    flex: 1,
    minWidth: 0,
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
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
  },
  shopToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.gutterSm,
    paddingVertical: 6,
    borderRadius: radii.full,
    backgroundColor: palette.primarySoft,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: radii.full,
  },
  scroll: {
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
  section: {
    gap: spacing.gutterSm,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  card: {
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
  dealThumb: {
    width: 56,
    height: 56,
    borderRadius: radii.default,
  },
  dealMeta: {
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
  orderHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  orderPriceCol: {
    alignItems: 'flex-end',
  },
  accentLabelText: {
    color: palette.onAccentContainer,
  },
  orderBtnsRow: {
    flexDirection: 'row',
    gap: spacing.gutterSm,
    paddingTop: spacing.gutterXs,
  },
  flexBtn: {
    flex: 1,
  },
  lowStockAlert: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
    backgroundColor: palette.accentContainer,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
  },
  lowStockLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
    flex: 1,
  },
  lowStockTextWrap: {
    flex: 1,
  },
  accentAlertTitle: {
    color: palette.onAccentContainer,
  },
  accentAlertSub: {
    color: palette.onAccentContainer,
  },
  updateLink: {
    color: palette.onAccentContainer,
    textDecorationLine: 'underline',
  },
  noticeBox: {
    backgroundColor: palette.surfaceContainerLow,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.md,
    padding: spacing.gutterMd,
    gap: 4,
  },
});
