import { StyleSheet, Text, View } from 'react-native';
import { StatusBadge } from '@/components/common/StatusBadge';
import { BottomSheetModal, SheetDetailCard } from '@/components/modals/BottomSheetModal';
import { palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { PlatformOrderRecord } from '@/types/domain';
import { formatRupees } from '@/utils/formatters';

interface SuperAdminOrderDetailModalProps {
  order: PlatformOrderRecord | null;
  onClose: () => void;
}

function getStageTone(status: string): 'primary' | 'accent' | 'error' | 'soft' {
  if (status === 'Cancelled' || status.includes('CANCELLED') || status.includes('REJECTED')) {
    return 'error';
  }
  if (status === 'Preparing' || status.includes('PREPARING')) {
    return 'accent';
  }
  if (status === 'Delivered' || status === 'DELIVERED') {
    return 'primary';
  }
  return 'soft';
}

export function SuperAdminOrderDetailModal({
  order,
  onClose,
}: SuperAdminOrderDetailModalProps) {
  return (
    <BottomSheetModal
      visible={Boolean(order)}
      title={`Order ${order?.orderNumber ?? ''}`}
      subtitle={order?.placedAtLabel ?? order?.shopSummary}
      onClose={onClose}
    >
      {order ? (
        <View style={styles.body}>
          <View style={styles.badgeStrip}>
            <StatusBadge
              label={order.rawStatus ? order.rawStatus.replace(/_/g, ' ') : order.status}
              tone={getStageTone(order.status)}
              pill
            />
            <StatusBadge
              label={order.isGroupOrder ? 'Group Buy Order' : 'Standard Order'}
              tone={order.isGroupOrder ? 'primary' : 'soft'}
              pill
            />
            <StatusBadge
              label={order.paymentStatus ?? order.paymentLabel}
              tone={order.paymentStatus === 'FAILED' ? 'error' : 'soft'}
              pill
            />
          </View>

          <View style={styles.section}>
            <Text style={[typography.labelSm, styles.sectionTitle]}>
              CUSTOMER &amp; DELIVERY DESTINATION
            </Text>
            <SheetDetailCard
              rows={[
                { label: 'Customer', value: order.customerName },
                ...(order.customerPhone
                  ? [{ label: 'Phone', value: order.customerPhone, tabular: true }]
                  : []),
                ...(order.customerEmail
                  ? [{ label: 'Email', value: order.customerEmail }]
                  : []),
                ...(order.buildingName
                  ? [
                      {
                        label: 'Building / Flat',
                        value: order.flatLabel
                          ? `${order.buildingName} • ${order.flatLabel}`
                          : order.buildingName,
                      },
                    ]
                  : []),
                ...(order.deliveryAddress
                  ? [{ label: 'Address', value: order.deliveryAddress }]
                  : []),
                {
                  label: 'Placed At',
                  value: order.placedAtLabel ?? order.metaLine,
                  tabular: true,
                },
              ]}
            />
          </View>

          {order.shopOrders && order.shopOrders.length > 0 ? (
            <View style={styles.section}>
              <Text style={[typography.labelSm, styles.sectionTitle]}>
                {`SHOP-WISE SPLITS (${order.shopOrders.length})`}
              </Text>
              {order.shopOrders.map((split) => (
                <View key={split.id} style={styles.splitCard}>
                  <View style={styles.splitHeader}>
                    <View style={styles.splitTitleCol}>
                      <Text style={[typography.labelLg, styles.darkText]}>
                        {split.shopName}
                      </Text>
                      <Text style={[typography.monoMd, styles.mutedText]}>
                        {split.vendorOrderNumber}
                      </Text>
                    </View>
                    <StatusBadge
                      label={split.status.replace(/_/g, ' ')}
                      tone={getStageTone(split.statusLabel)}
                      pill
                    />
                  </View>

                  {split.rejectionReason ? (
                    <Text style={[typography.bodySm, styles.errorText]}>
                      {`Rejection reason: ${split.rejectionReason}`}
                    </Text>
                  ) : null}

                  <View style={styles.itemsList}>
                    {split.items.map((item) => (
                      <View key={item.id} style={styles.itemRow}>
                        <View style={styles.itemLeft}>
                          <Text style={[typography.bodySm, styles.darkText]}>
                            {`${item.quantity}x ${item.productName} (${item.packLabel})`}
                          </Text>
                          <Text style={[typography.bodySm, typography.tabular, styles.mutedText]}>
                            {`${formatRupees(item.unitPrice)}/unit${
                              item.isGroupDeal ? ' • Group Tier' : ''
                            }`}
                          </Text>
                        </View>
                        <Text style={[typography.labelMd, typography.tabular, styles.darkText]}>
                          {formatRupees(item.lineTotal)}
                        </Text>
                      </View>
                    ))}
                  </View>

                  <View style={styles.splitFinanceRow}>
                    <Text style={[typography.bodySm, typography.tabular, styles.mutedText]}>
                      {`Subtotal: ${formatRupees(split.subtotal)} • Fee: ${formatRupees(
                        split.platformCommission
                      )}`}
                    </Text>
                    <Text style={[typography.labelMd, typography.tabular, styles.primaryText]}>
                      {`Net Shop: ${formatRupees(split.netShopAmount)}`}
                    </Text>
                  </View>

                  {split.packages.length > 0 ? (
                    <View style={styles.packagesBox}>
                      {split.packages.map((pkg) => (
                        <View key={pkg.id} style={styles.packageRow}>
                          <Text style={[typography.monoMd, styles.darkText]}>
                            {pkg.packageCode}
                          </Text>
                          <View style={styles.qrBadges}>
                            <StatusBadge
                              label={pkg.pickupVerified ? 'Pickup QR ✓' : 'Pickup Pending'}
                              tone={pkg.pickupVerified ? 'primary' : 'soft'}
                            />
                            <StatusBadge
                              label={pkg.handoverVerified ? 'Handover QR ✓' : 'Handover Pending'}
                              tone={pkg.handoverVerified ? 'primary' : 'soft'}
                            />
                          </View>
                        </View>
                      ))}
                    </View>
                  ) : null}
                </View>
              ))}
            </View>
          ) : null}

          <View style={styles.section}>
            <Text style={[typography.labelSm, styles.sectionTitle]}>
              DELIVERY PARTNER &amp; DISPATCH
            </Text>
            {order.deliveryPartner ? (
              <SheetDetailCard
                rows={[
                  {
                    label: 'Partner',
                    value: order.deliveryPartner.partnerCode
                      ? `${order.deliveryPartner.name} (${order.deliveryPartner.partnerCode})`
                      : order.deliveryPartner.name,
                  },
                  ...(order.deliveryPartner.phone
                    ? [{ label: 'Partner Phone', value: order.deliveryPartner.phone, tabular: true }]
                    : []),
                  ...(order.deliveryPartner.vehicleType
                    ? [
                        {
                          label: 'Vehicle',
                          value: order.deliveryPartner.vehicleNumber
                            ? `${order.deliveryPartner.vehicleType} (${order.deliveryPartner.vehicleNumber})`
                            : order.deliveryPartner.vehicleType,
                        },
                      ]
                    : []),
                  ...(order.deliveryPartner.assignmentStatus
                    ? [
                        {
                          label: 'Assignment Status',
                          value: order.deliveryPartner.assignmentStatus.replace(/_/g, ' '),
                        },
                      ]
                    : []),
                  ...(order.deliveryPartner.payoutAmount !== undefined
                    ? [
                        {
                          label: 'Rider Payout & Dist.',
                          value: `${formatRupees(order.deliveryPartner.payoutAmount)} • ${(
                            order.deliveryPartner.totalDistanceKm ?? 0
                          ).toFixed(1)} km`,
                          tabular: true,
                        },
                      ]
                    : []),
                ]}
              />
            ) : (
              <View style={styles.infoBox}>
                <Text style={[typography.bodySm, styles.mutedText]}>
                  No delivery partner claimed this assignment yet.
                </Text>
              </View>
            )}
          </View>

          <View style={styles.section}>
            <Text style={[typography.labelSm, styles.sectionTitle]}>
              FINANCIAL &amp; PAYMENT LEDGER
            </Text>
            <SheetDetailCard
              rows={[
                {
                  label: 'Items Subtotal (MRP)',
                  value: formatRupees(order.subtotal ?? order.amount),
                  tabular: true,
                },
                ...((order.groupSavings ?? 0) > 0
                  ? [
                      {
                        label: 'Group Buy Savings',
                        value: `-${formatRupees(order.groupSavings ?? 0)}`,
                        tabular: true,
                        tone: 'primary' as const,
                      },
                    ]
                  : []),
                ...((order.couponDiscount ?? 0) > 0
                  ? [
                      {
                        label: order.couponCode ? `Coupon (${order.couponCode})` : 'Coupon Discount',
                        value: `-${formatRupees(order.couponDiscount ?? 0)}`,
                        tabular: true,
                        tone: 'primary' as const,
                      },
                    ]
                  : []),
                ...(order.deliveryFee !== undefined
                  ? [{ label: 'Delivery Fee', value: formatRupees(order.deliveryFee), tabular: true }]
                  : []),
                ...(order.platformCommission !== undefined
                  ? [
                      {
                        label: 'Platform Commission',
                        value: formatRupees(order.platformCommission),
                        tabular: true,
                      },
                    ]
                  : []),
                { label: 'Payment Method', value: order.paymentLabel },
                ...(order.paymentReference
                  ? [{ label: 'Payment Ref ID', value: order.paymentReference }]
                  : []),
                {
                  label: 'Total Payable',
                  value: formatRupees(order.amount),
                  tabular: true,
                  tone: 'primary',
                },
              ]}
            />
          </View>

          {order.timeline && order.timeline.length > 0 ? (
            <View style={styles.section}>
              <Text style={[typography.labelSm, styles.sectionTitle]}>
                ORDER AUDIT TIMELINE
              </Text>
              <View style={styles.timelineCard}>
                {order.timeline.map((step, index) => (
                  <View
                    key={step.id}
                    style={[styles.timelineRow, index > 0 && styles.timelineDivider]}
                  >
                    <View style={styles.timelineHeader}>
                      <Text style={[typography.labelMd, styles.darkText]}>
                        {step.fromStatus
                          ? `${step.fromStatus.replace(/_/g, ' ')} → ${step.toStatus.replace(/_/g, ' ')}`
                          : step.toStatus.replace(/_/g, ' ')}
                      </Text>
                      <Text style={[typography.bodySm, typography.tabular, styles.mutedText]}>
                        {step.timestampLabel}
                      </Text>
                    </View>
                    {step.note ? (
                      <Text style={[typography.bodySm, styles.mutedText]}>{step.note}</Text>
                    ) : null}
                  </View>
                ))}
              </View>
            </View>
          ) : null}
        </View>
      ) : null}
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  body: {
    gap: spacing.gutterMd,
  },
  badgeStrip: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.gutterXs,
  },
  section: {
    gap: spacing.gutterXs,
  },
  sectionTitle: {
    color: palette.onSurfaceVariant,
    letterSpacing: 0.6,
  },
  splitCard: {
    backgroundColor: palette.surfaceContainerLow,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.md,
    padding: spacing.gutterMd,
    gap: spacing.gutterSm,
  },
  splitHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  splitTitleCol: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  itemsList: {
    borderTopWidth: 1,
    borderTopColor: palette.outlineVariant,
    paddingTop: spacing.gutterXs,
    gap: spacing.gutterXs,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  itemLeft: {
    flex: 1,
    minWidth: 0,
  },
  splitFinanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.gutterXs,
    borderTopWidth: 1,
    borderTopColor: palette.outlineVariant,
    paddingTop: spacing.gutterXs,
  },
  packagesBox: {
    gap: spacing.gutterXs,
    borderTopWidth: 1,
    borderTopColor: palette.outlineVariant,
    paddingTop: spacing.gutterXs,
  },
  packageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: spacing.gutterXs,
  },
  qrBadges: {
    flexDirection: 'row',
    gap: spacing.gutterXs,
  },
  infoBox: {
    backgroundColor: palette.surfaceContainerLow,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.md,
    padding: spacing.gutterMd,
  },
  timelineCard: {
    backgroundColor: palette.surfaceContainerLow,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.md,
    paddingHorizontal: spacing.gutterMd,
  },
  timelineRow: {
    paddingVertical: spacing.gutterSm,
    gap: 2,
  },
  timelineDivider: {
    borderTopWidth: 1,
    borderTopColor: palette.outlineVariant,
  },
  timelineHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  darkText: {
    color: palette.onSurface,
  },
  mutedText: {
    color: palette.onSurfaceVariant,
  },
  primaryText: {
    color: palette.primary,
  },
  errorText: {
    color: palette.error,
  },
});
