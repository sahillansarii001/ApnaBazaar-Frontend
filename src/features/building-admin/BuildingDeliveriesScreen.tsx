import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppIcon } from '@/components/common/AppIcon';
import { EmptyState } from '@/components/common/EmptyState';
import { ProfileAvatarBadge } from '@/components/common/ProfileAvatarBadge';
import { StatusBadge } from '@/components/common/StatusBadge';
import { useBuildingAdminStore } from '@/store/buildingAdminStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import { RefreshableScrollView } from '@/components/common/RefreshableScrollView';
import { useWorkspaceRefresh } from '@/hooks/useWorkspaceRefresh';

export function BuildingDeliveriesScreen() {
  const insets = useSafeAreaInsets();
  const windows = useBuildingAdminStore((state) => state.windows);
  const incomingDeliveries = useBuildingAdminStore((state) => state.incomingDeliveries);
  const floorDeliveries = useBuildingAdminStore((state) => state.floorDeliveries);
  const toggleWindowActive = useBuildingAdminStore((state) => state.toggleWindowActive);

  const scheduledOrdersTotal = windows.reduce(
    (sum, item) => sum + item.bookedCount,
    0
  );
  const incomingGroupsCount =
    incomingDeliveries.length > 0
      ? incomingDeliveries.filter((item) => item.status !== 'DELIVERED').length
      : floorDeliveries.filter((item) => item.status !== 'Delivered').length;

  const { refreshing, onRefresh, isLoading } = useWorkspaceRefresh();


  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 10) }]}>
        <View>
          <Text style={[typography.titleLg, styles.title]}>Delivery Coordination</Text>
          <Text style={[typography.bodySm, typography.tabular, styles.subtitle]}>
            {`${scheduledOrdersTotal} scheduled today • ${incomingGroupsCount} incoming`}
          </Text>
        </View>
        <StatusBadge label="Privacy Safe" tone="soft" pill />
      </View>

      <RefreshableScrollView refreshing={refreshing} onRefresh={onRefresh} isLoading={isLoading}
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[typography.titleMd, styles.title]}>Coordination Windows</Text>
            {windows.length > 0 ? (
              <Text style={[typography.labelSm, styles.subtitle]}>Tap to toggle</Text>
            ) : null}
          </View>

          {windows.length === 0 ? (
            <Text style={[typography.bodySm, styles.subtitle]}>
              No coordination windows are set up yet.
            </Text>
          ) : null}

          {windows.map((deliveryWindow) => {
            const isActive = deliveryWindow.status === 'Active';
            return (
              <Pressable
                key={deliveryWindow.id}
                onPress={() => toggleWindowActive(deliveryWindow.id)}
                style={[styles.windowCard, isActive && styles.windowCardActive]}
              >
                <View>
                  <Text style={[typography.labelLg, styles.title]}>{deliveryWindow.title}</Text>
                  <Text style={[typography.bodySm, typography.tabular, styles.subtitle]}>
                    {deliveryWindow.bookedCount} of {deliveryWindow.capacityCount} capacity booked
                  </Text>
                </View>
                <StatusBadge
                  label={deliveryWindow.status}
                  tone={isActive ? 'primary' : 'neutral'}
                  pill
                />
              </Pressable>
            );
          })}

          <Text style={[typography.bodySm, styles.subtitle]}>
            Note: These are building coordination windows, not guaranteed delivery times unless confirmed by the delivery service.
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={[typography.titleMd, styles.title]}>
            {`All Building Deliveries (${incomingDeliveries.length})`}
          </Text>
          {incomingDeliveries.length === 0 ? (
            <EmptyState
              icon="local_shipping"
              title="No active building deliveries"
              description="Live rider arrivals and flat drops for this building will appear here automatically."
            />
          ) : (
            incomingDeliveries.map((delivery) => {
              const deliveryTone =
                delivery.status === 'DELIVERED'
                  ? 'soft'
                  : delivery.status === 'OUT_FOR_DELIVERY' || delivery.status === 'PICKED_UP'
                    ? 'primary'
                    : 'accent';

              return (
                <View key={delivery.assignmentId} style={styles.partnerCard}>
                  <View style={styles.partnerTopRow}>
                    <View style={styles.partnerLeft}>
                      <ProfileAvatarBadge
                        name={delivery.partnerName}
                        size={44}
                      />
                      <View style={styles.partnerMeta}>
                        <Text style={[typography.titleMd, styles.title]} numberOfLines={1}>
                          {delivery.partnerName}
                        </Text>
                        <Text style={[typography.bodySm, styles.subtitle]} numberOfLines={1}>
                          {`${delivery.shopSummary} • ${delivery.packagesCount} ${
                            delivery.packagesCount === 1 ? 'package' : 'packages'
                          } • ETA ${delivery.etaMinutes} ${delivery.etaMinutes === 1 ? 'min' : 'mins'}`}
                        </Text>
                        {delivery.partnerVehicle ? (
                          <Text style={[typography.bodySm, styles.subtitle]} numberOfLines={1}>
                            {delivery.partnerVehicle}
                          </Text>
                        ) : null}
                      </View>
                    </View>
                    {delivery.partnerPhone ? (
                      <Pressable
                        onPress={() =>
                          Linking.openURL(`tel:${delivery.partnerPhone}`).catch(() => {})
                        }
                        accessibilityLabel={`Call ${delivery.partnerName}`}
                        style={styles.callBtn}
                      >
                        <AppIcon name="call" size={20} color={palette.primary} />
                      </Pressable>
                    ) : null}
                  </View>

                  <View style={styles.trackingBar}>
                    <Text style={[typography.monoMd, styles.primaryText]}>
                      {`${delivery.orderNumber} • ${delivery.dropFlatLabel}`}
                    </Text>
                    <StatusBadge
                      label={delivery.statusLabel}
                      tone={deliveryTone}
                      pill
                    />
                  </View>
                </View>
              );
            })
          )}
        </View>

        <View style={styles.section}>
          <Text style={[typography.titleMd, styles.title]}>
            Floor Overview
          </Text>
          {floorDeliveries.length === 0 ? (
            <View style={styles.overviewCard}>
              <Text style={[typography.bodySm, styles.subtitle, { padding: spacing.gutterMd }]}>
                No flat-level delivery stops active yet.
              </Text>
            </View>
          ) : (
            <View style={styles.overviewCard}>
              {floorDeliveries.map((floorDelivery, rowIndex) => (
                <View
                  key={`${floorDelivery.flatNumber}-${rowIndex}`}
                  style={[styles.overviewRow, rowIndex > 0 && styles.overviewDivider]}
                >
                  <Text style={[typography.labelLg, styles.title]}>
                    {floorDelivery.flatNumber}
                  </Text>
                  <StatusBadge
                    label={floorDelivery.status}
                    tone={
                      floorDelivery.status === 'Out for Delivery'
                        ? 'primary'
                        : floorDelivery.status === 'Delivered'
                          ? 'soft'
                          : 'neutral'
                    }
                    pill
                  />
                </View>
              ))}
            </View>
          )}
        </View>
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
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.pageMargin,
    gap: spacing.gutterLg,
    paddingBottom: spacing.gutterXl,
  },
  section: {
    gap: spacing.gutterSm,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  windowCard: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
    ...cardElevation,
  },
  windowCardActive: {
    borderColor: palette.primary,
  },
  partnerCard: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    gap: spacing.gutterMd,
    ...cardElevation,
  },
  partnerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  partnerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterMd,
    flex: 1,
    minWidth: 0,
  },
  partnerMeta: {
    flex: 1,
    minWidth: 0,
  },
  callBtn: {
    width: 40,
    height: 40,
    borderRadius: radii.full,
    backgroundColor: palette.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trackingBar: {
    backgroundColor: palette.surfaceContainerLow,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.md,
    paddingHorizontal: spacing.gutterSm,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  overviewCard: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    ...cardElevation,
  },
  overviewRow: {
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  overviewDivider: {
    borderTopWidth: 1,
    borderTopColor: palette.outlineVariant,
  },
});
