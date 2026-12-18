import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ActionButton } from '@/components/buttons/ActionButton';
import { AppIcon } from '@/components/common/AppIcon';
import { ProfileAvatarBadge } from '@/components/common/ProfileAvatarBadge';
import { StatusBadge } from '@/components/common/StatusBadge';
import { BottomSheetModal } from '@/components/modals/BottomSheetModal';
import { EditProfileSheet } from '@/components/modals/EditProfileSheet';
import { superAdminService } from '@/services/superAdminService';
import { useSessionStore } from '@/store/sessionStore';
import { useSuperAdminStore } from '@/store/superAdminStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import { formatRupees } from '@/utils/formatters';
import { RefreshableScrollView } from '@/components/common/RefreshableScrollView';
import { useWorkspaceRefresh } from '@/hooks/useWorkspaceRefresh';

type AdminModuleSheetKind =
  | 'delivery'
  | 'groups'
  | 'buildings'
  | 'settlements'
  | 'refunds';

export function SuperAdminMoreScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const session = useSessionStore((state) => state.session);
  const signOut = useSessionStore((state) => state.signOut);
  const sessionToken = session?.token;
  const platformStats = useSuperAdminStore((state) => state.platformStats);
  const platformOrders = useSuperAdminStore((state) => state.orders);
  const vendorApplications = useSuperAdminStore((state) => state.vendorApplications);
  const deliveryPartners = useSuperAdminStore((state) => state.deliveryPartners);
  const groupCampaigns = useSuperAdminStore((state) => state.groupCampaigns);
  const buildings = useSuperAdminStore((state) => state.buildings);
  const refunds = useSuperAdminStore((state) => state.refunds);
  const coupons = useSuperAdminStore((state) => state.coupons);
  const supportTickets = useSuperAdminStore((state) => state.supportTickets);
  const hydrateAdminOverview = useSuperAdminStore((state) => state.hydrateAdminOverview);
  const setDeliveryPartnerDecision = useSuperAdminStore(
    (state) => state.setDeliveryPartnerDecision
  );
  const setBuildingDecision = useSuperAdminStore((state) => state.setBuildingDecision);

  const [moduleSheet, setModuleSheet] = useState<{
    kind: AdminModuleSheetKind;
    title: string;
    detail: string;
  } | null>(null);
  const [busyRefundId, setBusyRefundId] = useState<string | null>(null);
  const [busyPartnerId, setBusyPartnerId] = useState<string | null>(null);
  const [busyBuildingId, setBusyBuildingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);

  const vendorsCount = platformStats?.vendorsCount ?? vendorApplications.length;
  const pendingVendorsCount =
    platformStats?.pendingVendorsCount ??
    vendorApplications.filter((v) => v.status === 'pending').length;
  const partnersCount = platformStats?.deliveryPartnersCount ?? deliveryPartners.length;
  const onlineCount =
    platformStats?.onlinePartnersCount ??
    deliveryPartners.filter((d) => d.isOnline).length;
  const activeDealsCount =
    platformStats?.activeGroupDealsCount ??
    groupCampaigns.filter((c) => c.status === 'ACTIVE' || c.status === 'active').length;
  const openRefundsCount =
    platformStats?.pendingRefundsCount ??
    refunds.filter((r) => r.status === 'REQUESTED' || r.status === 'PENDING').length;
  const openTicketsCount =
    platformStats?.openTicketsCount ??
    supportTickets.filter(
      (t) =>
        t.status === 'OPEN' ||
        t.status === 'IN_PROGRESS' ||
        t.status === 'ESCALATED'
    ).length;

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

  const handleDecidePartner = async (
    partnerId: string,
    decision: 'APPROVED' | 'REJECTED'
  ) => {
    setActionError(null);
    setBusyPartnerId(partnerId);
    try {
      await setDeliveryPartnerDecision(partnerId, decision);
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : 'Unable to update partner verification'
      );
    } finally {
      setBusyPartnerId(null);
    }
  };

  const handleDecideBuilding = async (
    buildingId: string,
    decision: 'APPROVED' | 'REJECTED'
  ) => {
    setActionError(null);
    setBusyBuildingId(buildingId);
    try {
      await setBuildingDecision(buildingId, decision);
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : 'Unable to update building verification'
      );
    } finally {
      setBusyBuildingId(null);
    }
  };

  const { refreshing, onRefresh, isLoading } = useWorkspaceRefresh();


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

      <RefreshableScrollView refreshing={refreshing} onRefresh={onRefresh} isLoading={isLoading}
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.profileCard}>
          <ProfileAvatarBadge
            uri={session?.avatarUrl}
            name={session?.fullName ?? 'Super Admin'}
            size={44}
          />
          <View style={styles.profileInfo}>
            <Text style={[typography.titleMd, styles.title]} numberOfLines={1}>
              {session?.fullName ?? 'Super Admin'}
            </Text>
            <Text style={[typography.bodySm, styles.subtitle]} numberOfLines={1}>
              {session?.phone ?? ''}
              {session?.email ? ` • ${session.email}` : ''}
            </Text>
          </View>
          <ActionButton
            label="Edit Profile"
            variant="neutral"
            compact
            onPress={() => setIsEditProfileOpen(true)}
          />
        </View>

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
                  {`${vendorsCount} active • ${pendingVendorsCount} pending`}
                </Text>
              </Pressable>

              <Pressable
                onPress={() =>
                  setModuleSheet({
                    kind: 'delivery',
                    title: 'Delivery Partners',
                    detail: `${partnersCount} registered delivery partners (${onlineCount} online across key operational zones).`,
                  })
                }
                style={styles.moduleCard}
              >
                <AppIcon name="two_wheeler" size={24} color={palette.primary} />
                <Text style={[typography.titleMd, styles.title]}>Delivery Partners</Text>
                <Text style={[typography.bodySm, styles.subtitle]}>
                  {`${partnersCount} total • ${onlineCount} online`}
                </Text>
              </Pressable>
            </View>

            <View style={styles.gridRow}>
              <Pressable
                onPress={() =>
                  setModuleSheet({
                    kind: 'groups',
                    title: 'Group Buying Monitor',
                    detail: `${activeDealsCount} live group buying ${activeDealsCount === 1 ? 'campaign' : 'campaigns'} running across partner societies.`,
                  })
                }
                style={styles.moduleCard}
              >
                <AppIcon name="groups" size={24} color={palette.primary} />
                <Text style={[typography.titleMd, styles.title]}>Group Buying</Text>
                <Text style={[typography.bodySm, styles.subtitle]}>
                  {`${activeDealsCount} live ${activeDealsCount === 1 ? 'campaign' : 'campaigns'}`}
                </Text>
              </Pressable>

              <Pressable
                onPress={() =>
                  setModuleSheet({
                    kind: 'buildings',
                    title: 'Buildings & Zones',
                    detail: `${buildings.length} residential ${buildings.length === 1 ? 'society' : 'societies'} registered on Apna बाजार.`,
                  })
                }
                style={styles.moduleCard}
              >
                <AppIcon name="apartment" size={24} color={palette.primary} />
                <Text style={[typography.titleMd, styles.title]}>Buildings &amp; Zones</Text>
                <Text style={[typography.bodySm, styles.subtitle]}>
                  {`${buildings.length} ${buildings.length === 1 ? 'apartment' : 'apartments'}`}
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
                  detail: `Total tracked platform GMV: ${formatRupees(
                    platformStats?.totalRevenue ??
                      platformOrders.reduce((sum, order) => sum + order.amount, 0)
                  )}. Daily vendor payout batch runs automatically at 9:00 AM.`,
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
                  detail: `${openRefundsCount} pending refund requests in queue awaiting admin verification.`,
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
              onPress={() => router.push('/(super-admin)/coupons' as any)}
              style={[styles.listRow, styles.rowDivider]}
            >
              <View style={styles.listLeft}>
                <AppIcon name="local_offer" size={20} color={palette.primary} />
                <Text style={[typography.labelLg, styles.title]}>
                  Coupons &amp; Promotions
                </Text>
              </View>
              <Text style={[typography.bodySm, styles.subtitle]}>
                {`${coupons.filter((c) => c.isActive).length} active`}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => router.push('/(super-admin)/support' as any)}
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
          </View>
        </View>

        <ActionButton
          label="Sign Out"
          variant="danger"
          icon="logout"
          onPress={() => {
            signOut();
            router.replace('/(auth)/role-portal');
          }}
        />
      </RefreshableScrollView>

      <EditProfileSheet
        visible={isEditProfileOpen}
        onClose={() => setIsEditProfileOpen(false)}
      />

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
            <View key={partner.id} style={styles.sheetRecordCol}>
              <View style={styles.sheetRecordRow}>
                <View style={styles.sheetRecordInfo}>
                  <Text style={[typography.labelMd, styles.title]}>
                    {partner.fullName} ({partner.partnerCode})
                  </Text>
                  <Text style={[typography.bodySm, styles.subtitle]}>
                    {partner.zone} • {partner.vehicleType ?? 'Two-Wheeler'}
                    {partner.vehicleNumber ? ` (${partner.vehicleNumber})` : ''} •{' '}
                    {partner.completedTrips} trips • {partner.isOnline ? 'Online' : 'Offline'}
                  </Text>
                </View>
                <StatusBadge
                  label={partner.verificationStatus}
                  tone={
                    partner.verificationStatus === 'APPROVED'
                      ? 'primary'
                      : partner.verificationStatus === 'REJECTED'
                        ? 'error'
                        : 'soft'
                  }
                  pill
                />
              </View>
              {partner.verificationStatus === 'PENDING' ||
              partner.verificationStatus === 'DOCS_REQUESTED' ? (
                <View style={styles.refundActions}>
                  <ActionButton
                    label="Approve Partner"
                    compact
                    loading={busyPartnerId === partner.id}
                    onPress={() => {
                      void handleDecidePartner(partner.id, 'APPROVED');
                    }}
                    style={styles.flexAction}
                  />
                  <ActionButton
                    label="Reject"
                    variant="destructive"
                    compact
                    loading={busyPartnerId === partner.id}
                    onPress={() => {
                      void handleDecidePartner(partner.id, 'REJECTED');
                    }}
                    style={styles.flexAction}
                  />
                </View>
              ) : null}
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
            <View key={building._id} style={styles.sheetRecordCol}>
              <View style={styles.sheetRecordRow}>
                <View style={styles.sheetRecordInfo}>
                  <Text style={[typography.labelMd, styles.title]}>{building.name}</Text>
                  <Text style={[typography.bodySm, styles.subtitle]}>{building.area}</Text>
                </View>
                <StatusBadge
                  label={building.approvalStatus}
                  tone={
                    building.approvalStatus === 'APPROVED'
                      ? 'soft'
                      : building.approvalStatus === 'PENDING'
                        ? 'accent'
                        : 'error'
                  }
                  pill
                />
              </View>
              {building.approvalStatus !== 'APPROVED' ? (
                <View style={styles.refundActions}>
                  <ActionButton
                    label="Approve Building"
                    compact
                    loading={busyBuildingId === building._id}
                    onPress={() => {
                      void handleDecideBuilding(building._id, 'APPROVED');
                    }}
                    style={styles.flexAction}
                  />
                  {building.approvalStatus === 'PENDING' ? (
                    <ActionButton
                      label="Reject"
                      variant="destructive"
                      compact
                      loading={busyBuildingId === building._id}
                      onPress={() => {
                        void handleDecideBuilding(building._id, 'REJECTED');
                      }}
                      style={styles.flexAction}
                    />
                  ) : null}
                </View>
              ) : null}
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
              {refund.status === 'PENDING' || refund.status === 'REQUESTED' ? (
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
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterMd,
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    ...cardElevation,
  },
  profileInfo: {
    flex: 1,
    minWidth: 0,
    gap: 2,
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
