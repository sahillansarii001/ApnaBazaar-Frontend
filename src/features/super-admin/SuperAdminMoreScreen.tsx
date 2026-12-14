import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ActionButton } from '@/components/buttons/ActionButton';
import { AppIcon } from '@/components/common/AppIcon';
import { StatusBadge } from '@/components/common/StatusBadge';
import { BottomSheetModal } from '@/components/modals/BottomSheetModal';
import { appEnv } from '@/constants/env';
import { superAdminService } from '@/services/superAdminService';
import { useSessionStore } from '@/store/sessionStore';
import { useSuperAdminStore } from '@/store/superAdminStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import { formatRupees } from '@/utils/formatters';

type AdminModuleSheetKind =
  | 'delivery'
  | 'groups'
  | 'buildings'
  | 'settlements'
  | 'refunds'
  | 'coupons'
  | 'support';

export function SuperAdminMoreScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const signOut = useSessionStore((state) => state.signOut);
  const sessionToken = useSessionStore((state) => state.session?.token);
  const platformStats = useSuperAdminStore((state) => state.platformStats);
  const deliveryPartners = useSuperAdminStore((state) => state.deliveryPartners);
  const groupCampaigns = useSuperAdminStore((state) => state.groupCampaigns);
  const buildings = useSuperAdminStore((state) => state.buildings);
  const refunds = useSuperAdminStore((state) => state.refunds);
  const coupons = useSuperAdminStore((state) => state.coupons);
  const supportTickets = useSuperAdminStore((state) => state.supportTickets);
  const hydrateAdminOverview = useSuperAdminStore((state) => state.hydrateAdminOverview);

  const [moduleSheet, setModuleSheet] = useState<{
    kind: AdminModuleSheetKind;
    title: string;
    detail: string;
  } | null>(null);
  const [busyRefundId, setBusyRefundId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const isLive = !appEnv.useMockData && Boolean(platformStats);
  const openRefundsCount = isLive
    ? (platformStats?.pendingRefundsCount ?? refunds.filter((r) => r.status === 'PENDING').length)
    : 4;
  const openTicketsCount = isLive
    ? (platformStats?.openTicketsCount ?? supportTickets.filter((t) => t.status === 'OPEN').length)
    : 7;

  const handleDecideRefund = async (refundId: string, decision: 'APPROVED' | 'REJECTED') => {
    setActionError(null);
    setBusyRefundId(refundId);
    try {
      await superAdminService.decideRefund(refundId, decision, sessionToken);
      await hydrateAdminOverview(sessionToken);
    } catch (error) {
      setActionError(error instanceof Error ? error.message : 'Unable to update refund decision');
    } finally {
      setBusyRefundId(null);
    }
  };

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 10) }]}>
        <View>
          <Text style={[typography.titleLg, styles.title]}>Platform Modules</Text>
          <Text style={[typography.bodySm, styles.subtitle]}>
            Super Admin Controls &amp; Settings
          </Text>
        </View>
        <StatusBadge label="2FA Active" tone="soft" pill />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.section}>
          <Text style={[typography.labelSm, styles.sectionLabel]}>
            MARKETPLACE OPERATIONS
          </Text>
          <View style={styles.grid}>
            <View style={styles.gridRow}>
              <Pressable
                onPress={() => router.push('/(super-admin)/vendor-verification')}
                style={styles.moduleCard}
              >
                <AppIcon name="storefront" size={24} color={palette.primary} />
                <Text style={[typography.titleMd, styles.title]}>Vendors</Text>
                <Text style={[typography.bodySm, styles.subtitle]}>
                  {isLive
                    ? `${platformStats?.vendorsCount ?? 0} active • ${platformStats?.pendingVendorsCount ?? 0} pending`
                    : '312 active • 5 pending'}
                </Text>
              </Pressable>

              <Pressable
                onPress={() =>
                  setModuleSheet({
                    kind: 'delivery',
                    title: 'Delivery Partners',
                    detail: isLive
                      ? `${deliveryPartners.length} registered partners (${platformStats?.onlinePartnersCount ?? 0} online).`
                      : '186 verified riders across Indiranagar, Domlur & Koramangala. 112 currently online.',
                  })
                }
                style={styles.moduleCard}
              >
                <AppIcon name="two_wheeler" size={24} color={palette.primary} />
                <Text style={[typography.titleMd, styles.title]}>Delivery Partners</Text>
                <Text style={[typography.bodySm, styles.subtitle]}>
                  {isLive
                    ? `${platformStats?.deliveryPartnersCount ?? deliveryPartners.length} total • ${platformStats?.onlinePartnersCount ?? 0} online`
                    : '186 total • 112 online'}
                </Text>
              </Pressable>
            </View>

            <View style={styles.gridRow}>
              <Pressable
                onPress={() =>
                  setModuleSheet({
                    kind: 'groups',
                    title: 'Group Buying Monitor',
                    detail: isLive
                      ? `${groupCampaigns.length} group campaigns tracked from database.`
                      : '48 active campaigns running across 64 partner apartments with 920 active buyers.',
                  })
                }
                style={styles.moduleCard}
              >
                <AppIcon name="groups" size={24} color={palette.primary} />
                <Text style={[typography.titleMd, styles.title]}>Group Buying</Text>
                <Text style={[typography.bodySm, styles.subtitle]}>
                  {isLive
                    ? `${platformStats?.activeGroupDealsCount ?? groupCampaigns.length} live campaigns`
                    : '48 live campaigns'}
                </Text>
              </Pressable>

              <Pressable
                onPress={() =>
                  setModuleSheet({
                    kind: 'buildings',
                    title: 'Buildings & Zones',
                    detail: isLive
                      ? `${buildings.length} partner buildings registered on Apna बाजार.`
                      : '64 verified residential societies including Green Park Residency and Green Heights.',
                  })
                }
                style={styles.moduleCard}
              >
                <AppIcon name="apartment" size={24} color={palette.primary} />
                <Text style={[typography.titleMd, styles.title]}>Buildings &amp; Zones</Text>
                <Text style={[typography.bodySm, styles.subtitle]}>
                  {isLive ? `${buildings.length} apartments` : '64 apartments'}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={[typography.labelSm, styles.sectionLabel]}>
            FINANCE, PROMOS &amp; SUPPORT
          </Text>
          <View style={styles.listCard}>
            <Pressable
              onPress={() =>
                setModuleSheet({
                  kind: 'settlements',
                  title: 'Payments & Settlements',
                  detail: isLive
                    ? `Total tracked platform GMV: ${formatRupees(platformStats?.totalRevenue ?? 0)}. Next vendor payout batch runs daily at 9:00 AM.`
                    : 'Next daily vendor payout batch (₹3,84,200) scheduled for 9:00 AM.',
                })
              }
              style={styles.listRow}
            >
              <View style={styles.listLeft}>
                <AppIcon name="payments" size={20} color={palette.primary} />
                <Text style={[typography.labelLg, styles.title]}>
                  Payments &amp; Settlements
                </Text>
              </View>
              <Text style={[typography.bodySm, styles.subtitle]}>→</Text>
            </Pressable>

            <Pressable
              onPress={() =>
                setModuleSheet({
                  kind: 'refunds',
                  title: 'Refund Management',
                  detail: isLive
                    ? `${openRefundsCount} pending refund requests in queue.`
                    : '4 open refund requests totalling ₹1,260 awaiting approval.',
                })
              }
              style={[styles.listRow, styles.rowDivider]}
            >
              <View style={styles.listLeft}>
                <AppIcon name="currency_rupee" size={20} color={palette.primary} />
                <Text style={[typography.labelLg, styles.title]}>Refund Management</Text>
              </View>
              <StatusBadge label={`${openRefundsCount} Open`} tone="accent" pill />
            </Pressable>

            <Pressable
              onPress={() =>
                setModuleSheet({
                  kind: 'coupons',
                  title: 'Coupons & Promotions',
                  detail: isLive
                    ? `${coupons.filter((c) => c.isActive).length} active coupons configured.`
                    : '8 active city-wide and first-group-order promo rules.',
                })
              }
              style={[styles.listRow, styles.rowDivider]}
            >
              <View style={styles.listLeft}>
                <AppIcon name="local_offer" size={20} color={palette.primary} />
                <Text style={[typography.labelLg, styles.title]}>
                  Coupons &amp; Promotions
                </Text>
              </View>
              <Text style={[typography.bodySm, styles.subtitle]}>
                {isLive ? `${coupons.filter((c) => c.isActive).length} active` : '8 active'}
              </Text>
            </Pressable>

            <Pressable
              onPress={() =>
                setModuleSheet({
                  kind: 'support',
                  title: 'Support & Complaints',
                  detail: isLive
                    ? `${openTicketsCount} open support tickets.`
                    : '7 open support tickets including #TKT-204 (Missing item).',
                })
              }
              style={[styles.listRow, styles.rowDivider]}
            >
              <View style={styles.listLeft}>
                <AppIcon name="support_agent" size={20} color={palette.primary} />
                <Text style={[typography.labelLg, styles.title]}>
                  Support &amp; Complaints
                </Text>
              </View>
              <StatusBadge label={`${openTicketsCount} Open`} tone="error" pill />
            </Pressable>

            <Pressable
              onPress={() => {
                signOut();
                router.replace('/(auth)/role-portal');
              }}
              style={[styles.listRow, styles.rowDivider]}
            >
              <View style={styles.listLeft}>
                <AppIcon name="security" size={20} color={palette.primary} />
                <Text style={[typography.labelLg, styles.title]}>Sign Out</Text>
              </View>
              <Text style={[typography.bodySm, styles.subtitle]}>→</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>

      <BottomSheetModal
        visible={Boolean(moduleSheet)}
        title={moduleSheet?.title ?? ''}
        onClose={() => {
          setActionError(null);
          setModuleSheet(null);
        }}
      >
        <Text style={[typography.bodyMd, styles.subtitle]}>{moduleSheet?.detail}</Text>
        {actionError ? <Text style={[typography.bodySm, styles.errorText]}>{actionError}</Text> : null}

        {moduleSheet?.kind === 'delivery' &&
          deliveryPartners.map((partner) => (
            <View key={partner.id} style={styles.sheetRecordRow}>
              <View style={styles.sheetRecordInfo}>
                <Text style={[typography.labelMd, styles.title]}>
                  {partner.fullName} ({partner.partnerCode})
                </Text>
                <Text style={[typography.bodySm, styles.subtitle]}>
                  {partner.zone} • {partner.completedTrips} trips • {partner.isOnline ? 'Online' : 'Offline'}
                </Text>
              </View>
              <StatusBadge label={partner.verificationStatus} tone="soft" pill />
            </View>
          ))}

        {moduleSheet?.kind === 'groups' &&
          groupCampaigns.map((campaign) => (
            <View key={campaign._id} style={styles.sheetRecordRow}>
              <View style={styles.sheetRecordInfo}>
                <Text style={[typography.labelMd, styles.title]}>
                  {campaign.campaignCode} • {campaign.title}
                </Text>
                <Text style={[typography.bodySm, styles.subtitle]}>
                  {campaign.currentQuantity}/{campaign.targetQuantity} units
                </Text>
              </View>
              <StatusBadge label={campaign.status} tone="primary" pill />
            </View>
          ))}

        {moduleSheet?.kind === 'buildings' &&
          buildings.map((building) => (
            <View key={building._id} style={styles.sheetRecordRow}>
              <View style={styles.sheetRecordInfo}>
                <Text style={[typography.labelMd, styles.title]}>{building.name}</Text>
                <Text style={[typography.bodySm, styles.subtitle]}>{building.area}</Text>
              </View>
              <StatusBadge label={building.approvalStatus} tone="soft" pill />
            </View>
          ))}

        {moduleSheet?.kind === 'refunds' &&
          refunds.map((refund) => (
            <View key={refund._id} style={styles.sheetRecordCol}>
              <View style={styles.sheetRecordRow}>
                <View style={styles.sheetRecordInfo}>
                  <Text style={[typography.labelMd, styles.title]}>
                    {formatRupees(refund.amount)}
                  </Text>
                  <Text style={[typography.bodySm, styles.subtitle]}>{refund.reason}</Text>
                </View>
                <StatusBadge label={refund.status} tone="accent" pill />
              </View>
              {refund.status === 'PENDING' ? (
                <View style={styles.refundActions}>
                  <ActionButton
                    label="Approve"
                    compact
                    loading={busyRefundId === refund._id}
                    onPress={() => {
                      void handleDecideRefund(refund._id, 'APPROVED');
                    }}
                    style={styles.flexAction}
                  />
                  <ActionButton
                    label="Reject"
                    variant="destructive"
                    compact
                    loading={busyRefundId === refund._id}
                    onPress={() => {
                      void handleDecideRefund(refund._id, 'REJECTED');
                    }}
                    style={styles.flexAction}
                  />
                </View>
              ) : null}
            </View>
          ))}

        {moduleSheet?.kind === 'coupons' &&
          coupons.map((coupon) => (
            <View key={coupon._id} style={styles.sheetRecordRow}>
              <View style={styles.sheetRecordInfo}>
                <Text style={[typography.monoMd, styles.title]}>{coupon.code}</Text>
                <Text style={[typography.bodySm, styles.subtitle]}>{coupon.title}</Text>
              </View>
              <StatusBadge
                label={coupon.isActive ? 'Active' : 'Inactive'}
                tone={coupon.isActive ? 'primary' : 'neutral'}
                pill
              />
            </View>
          ))}

        {moduleSheet?.kind === 'support' &&
          supportTickets.map((ticket) => (
            <View key={ticket._id} style={styles.sheetRecordRow}>
              <View style={styles.sheetRecordInfo}>
                <Text style={[typography.labelMd, styles.title]}>
                  {ticket.ticketCode} • {ticket.subject}
                </Text>
                <Text style={[typography.bodySm, styles.subtitle]}>{ticket.priority} priority</Text>
              </View>
              <StatusBadge label={ticket.status} tone="error" pill />
            </View>
          ))}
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
  title: {
    color: palette.onSurface,
  },
  subtitle: {
    color: palette.onSurfaceVariant,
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
  sectionLabel: {
    color: palette.onSurfaceVariant,
  },
  grid: {
    gap: spacing.gutterMd,
  },
  gridRow: {
    flexDirection: 'row',
    gap: spacing.gutterMd,
  },
  moduleCard: {
    flex: 1,
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    gap: 8,
    ...cardElevation,
  },
  listCard: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    ...cardElevation,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: 14,
  },
  rowDivider: {
    borderTopWidth: 1,
    borderTopColor: palette.outlineVariant,
  },
  listLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterMd,
  },
  sheetRecordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
    padding: spacing.gutterMd,
    backgroundColor: palette.surfaceContainerLow,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.md,
  },
  sheetRecordCol: {
    gap: spacing.gutterSm,
    padding: spacing.gutterMd,
    backgroundColor: palette.surfaceContainerLow,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.md,
  },
  sheetRecordInfo: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  refundActions: {
    flexDirection: 'row',
    gap: spacing.gutterSm,
  },
  flexAction: {
    flex: 1,
  },
  errorText: {
    color: palette.error,
  },
});
