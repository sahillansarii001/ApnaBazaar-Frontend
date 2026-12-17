import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { ActionButton } from '@/components/buttons/ActionButton';
import { MetricCard } from '@/components/cards/MetricCard';
import { EmptyState } from '@/components/common/EmptyState';
import { ProgressBar } from '@/components/common/ProgressBar';
import { StatusBadge } from '@/components/common/StatusBadge';
import { FilterChipRow } from '@/components/forms/FilterChipRow';
import { SearchField } from '@/components/forms/SearchField';
import { BottomSheetModal } from '@/components/modals/BottomSheetModal';
import { ContextualHeader } from '@/components/navigation/ContextualHeader';
import { superAdminService, type UpsertCouponPayload } from '@/services/superAdminService';
import { useSessionStore } from '@/store/sessionStore';
import { useSuperAdminStore } from '@/store/superAdminStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { CouponDiscountType, CouponRecord } from '@/types/domain';
import { clampPercentage, formatRupees } from '@/utils/formatters';
import { RefreshableScrollView } from '@/components/common/RefreshableScrollView';
import { useWorkspaceRefresh } from '@/hooks/useWorkspaceRefresh';

type CouponFilter = 'ALL' | 'ACTIVE' | 'PAUSED' | 'EXPIRED' | 'GROUP_ONLY';

const COUPON_FILTERS: { id: CouponFilter; label: string }[] = [
  { id: 'ALL', label: 'All' },
  { id: 'ACTIVE', label: 'Active' },
  { id: 'PAUSED', label: 'Paused' },
  { id: 'EXPIRED', label: 'Expired' },
  { id: 'GROUP_ONLY', label: 'Group Buy' },
];

const VALIDITY_DAY_PRESETS = [7, 30, 90];

function isCouponExpired(coupon: CouponRecord): boolean {
  if (!coupon.expiresAt) return false;
  const expiryTime = new Date(coupon.expiresAt).getTime();
  return Number.isFinite(expiryTime) && expiryTime < Date.now();
}

function formatExpiryLabel(expiresAt?: string): string {
  if (!expiresAt) return 'No expiry';
  const parsed = new Date(expiresAt);
  if (Number.isNaN(parsed.getTime())) return 'No expiry';
  return parsed.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

interface CouponFormModalProps {
  visible: boolean;
  editingCoupon: CouponRecord | null;
  onClose: () => void;
  onSubmit: (payload: UpsertCouponPayload, couponId?: string) => Promise<void>;
}

function CouponFormBody({
  editingCoupon,
  onClose,
  onSubmit,
}: Omit<CouponFormModalProps, 'visible'>) {
  const [code, setCode] = useState(editingCoupon?.code ?? '');
  const [title, setTitle] = useState(editingCoupon?.title ?? '');
  const [discountType, setDiscountType] = useState<CouponDiscountType>(
    editingCoupon?.discountType ?? 'PERCENTAGE'
  );
  const [discountValue, setDiscountValue] = useState(
    editingCoupon ? String(editingCoupon.discountValue) : '15'
  );
  const [minOrderValue, setMinOrderValue] = useState(
    editingCoupon ? String(editingCoupon.minOrderValue) : '299'
  );
  const [maxDiscountAmount, setMaxDiscountAmount] = useState(
    editingCoupon?.maxDiscountAmount !== undefined
      ? String(editingCoupon.maxDiscountAmount)
      : ''
  );
  const [usageLimit, setUsageLimit] = useState(
    editingCoupon ? String(editingCoupon.usageLimit) : '200'
  );
  const [perUserLimit, setPerUserLimit] = useState(
    editingCoupon ? String(editingCoupon.perUserLimit) : '1'
  );
  const [validityDays, setValidityDays] = useState(30);
  const [firstGroupOrderOnly, setFirstGroupOrderOnly] = useState(
    editingCoupon?.firstGroupOrderOnly ?? false
  );
  const [isActive, setIsActive] = useState(editingCoupon?.isActive ?? true);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const handleSave = async () => {
    const cleanCode = code.trim().toUpperCase().replace(/\s+/g, '');
    const cleanTitle = title.trim();
    const numericDiscount = Number(discountValue);
    const numericMinOrder = Number(minOrderValue || '0');
    const numericMaxCap = maxDiscountAmount.trim()
      ? Number(maxDiscountAmount.trim())
      : undefined;
    const numericUsage = Number.parseInt(usageLimit, 10);
    const numericPerUser = Number.parseInt(perUserLimit, 10);

    if (cleanCode.length < 3) {
      setFormError('Coupon code must be at least 3 characters (e.g. SAVE50).');
      return;
    }
    if (cleanTitle.length < 3) {
      setFormError('Enter a clear promotion title.');
      return;
    }
    if (!Number.isFinite(numericDiscount) || numericDiscount <= 0) {
      setFormError('Discount value must be greater than zero.');
      return;
    }
    if (discountType === 'PERCENTAGE' && numericDiscount > 100) {
      setFormError('Percentage discount cannot exceed 100%.');
      return;
    }
    if (!Number.isFinite(numericMinOrder) || numericMinOrder < 0) {
      setFormError('Minimum order value cannot be negative.');
      return;
    }
    if (!Number.isFinite(numericUsage) || numericUsage < 1) {
      setFormError('Usage limit must be at least 1.');
      return;
    }
    if (!Number.isFinite(numericPerUser) || numericPerUser < 1) {
      setFormError('Per-user limit must be at least 1.');
      return;
    }

    const now = new Date();
    const nextExpiry = new Date(
      now.getTime() + validityDays * 24 * 60 * 60 * 1000
    );

    const payload: UpsertCouponPayload = {
      code: cleanCode,
      title: cleanTitle,
      discountType,
      discountValue: numericDiscount,
      minOrderValue: numericMinOrder,
      ...(numericMaxCap && Number.isFinite(numericMaxCap) && numericMaxCap > 0
        ? { maxDiscountAmount: numericMaxCap }
        : {}),
      startsAt: editingCoupon?.startsAt ?? now.toISOString(),
      expiresAt: nextExpiry.toISOString(),
      usageLimit: numericUsage,
      perUserLimit: numericPerUser,
      firstGroupOrderOnly,
      isActive,
    };

    setFormError(null);
    setIsSaving(true);
    try {
      await onSubmit(payload, editingCoupon?._id);
      onClose();
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : 'Unable to save coupon.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <View style={styles.formBody}>
      {formError ? (
        <View style={styles.errorBanner}>
          <Text style={[typography.bodySm, styles.errorText]}>{formError}</Text>
        </View>
      ) : null}

      <View style={styles.fieldGroup}>
        <Text style={[typography.labelMd, styles.title]}>Promo Code *</Text>
        <TextInput
          value={code}
          onChangeText={(text) => setCode(text.toUpperCase())}
          placeholder="e.g. FRESH50 or GROUP15"
          placeholderTextColor={palette.onSurfaceVariant}
          autoCapitalize="characters"
          autoCorrect={false}
          style={[typography.monoMd, styles.input]}
        />
      </View>

      <View style={styles.fieldGroup}>
        <Text style={[typography.labelMd, styles.title]}>Promotion Title *</Text>
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="e.g. Weekend Grocery Saver"
          placeholderTextColor={palette.onSurfaceVariant}
          style={styles.input}
        />
      </View>

      <View style={styles.fieldGroup}>
        <Text style={[typography.labelMd, styles.title]}>Discount Type</Text>
        <View style={styles.chipRow}>
          {(['PERCENTAGE', 'FIXED'] as CouponDiscountType[]).map((kind) => {
            const active = discountType === kind;
            return (
              <Pressable
                key={kind}
                onPress={() => setDiscountType(kind)}
                style={[styles.toggleChip, active && styles.toggleChipActive]}
              >
                <Text
                  style={[
                    typography.labelSm,
                    active ? styles.onPrimaryText : styles.subtitle,
                  ]}
                >
                  {kind === 'PERCENTAGE' ? '% Percentage' : '₹ Flat Amount'}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.twoColRow}>
        <View style={[styles.fieldGroup, styles.halfCol]}>
          <Text style={[typography.labelMd, styles.title]}>
            {discountType === 'PERCENTAGE' ? 'Discount (%)' : 'Discount (₹)'}
          </Text>
          <TextInput
            value={discountValue}
            onChangeText={setDiscountValue}
            keyboardType="numeric"
            placeholder="15"
            placeholderTextColor={palette.onSurfaceVariant}
            style={styles.input}
          />
        </View>
        <View style={[styles.fieldGroup, styles.halfCol]}>
          <Text style={[typography.labelMd, styles.title]}>Min Order (₹)</Text>
          <TextInput
            value={minOrderValue}
            onChangeText={setMinOrderValue}
            keyboardType="numeric"
            placeholder="299"
            placeholderTextColor={palette.onSurfaceVariant}
            style={styles.input}
          />
        </View>
      </View>

      {discountType === 'PERCENTAGE' ? (
        <View style={styles.fieldGroup}>
          <Text style={[typography.labelMd, styles.title]}>
            Max Discount Cap (₹, Optional)
          </Text>
          <TextInput
            value={maxDiscountAmount}
            onChangeText={setMaxDiscountAmount}
            keyboardType="numeric"
            placeholder="e.g. 150"
            placeholderTextColor={palette.onSurfaceVariant}
            style={styles.input}
          />
        </View>
      ) : null}

      <View style={styles.twoColRow}>
        <View style={[styles.fieldGroup, styles.halfCol]}>
          <Text style={[typography.labelMd, styles.title]}>Total Usage Cap</Text>
          <TextInput
            value={usageLimit}
            onChangeText={setUsageLimit}
            keyboardType="number-pad"
            placeholder="200"
            placeholderTextColor={palette.onSurfaceVariant}
            style={styles.input}
          />
        </View>
        <View style={[styles.fieldGroup, styles.halfCol]}>
          <Text style={[typography.labelMd, styles.title]}>Per Customer Cap</Text>
          <TextInput
            value={perUserLimit}
            onChangeText={setPerUserLimit}
            keyboardType="number-pad"
            placeholder="1"
            placeholderTextColor={palette.onSurfaceVariant}
            style={styles.input}
          />
        </View>
      </View>

      <View style={styles.fieldGroup}>
        <Text style={[typography.labelMd, styles.title]}>Validity Window</Text>
        <View style={styles.chipRow}>
          {VALIDITY_DAY_PRESETS.map((days) => {
            const selected = validityDays === days;
            return (
              <Pressable
                key={days}
                onPress={() => setValidityDays(days)}
                style={[styles.toggleChip, selected && styles.toggleChipActive]}
              >
                <Text
                  style={[
                    typography.labelSm,
                    selected ? styles.onPrimaryText : styles.subtitle,
                  ]}
                >
                  {`${days} Days`}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <View style={styles.chipRow}>
        <Pressable
          onPress={() => setFirstGroupOrderOnly((v) => !v)}
          style={[
            styles.toggleChip,
            firstGroupOrderOnly && styles.toggleChipActive,
          ]}
        >
          <Text
            style={[
              typography.labelSm,
              firstGroupOrderOnly ? styles.onPrimaryText : styles.subtitle,
            ]}
          >
            First Group Order Only
          </Text>
        </Pressable>
        <Pressable
          onPress={() => setIsActive((v) => !v)}
          style={[styles.toggleChip, isActive && styles.toggleChipActive]}
        >
          <Text
            style={[
              typography.labelSm,
              isActive ? styles.onPrimaryText : styles.subtitle,
            ]}
          >
            {isActive ? 'Active Now' : 'Paused'}
          </Text>
        </Pressable>
      </View>

      <View style={styles.twoColRow}>
        <ActionButton
          label="Cancel"
          variant="neutral"
          onPress={onClose}
          style={styles.halfCol}
        />
        <ActionButton
          label={isSaving ? 'Saving...' : editingCoupon ? 'Save Coupon' : 'Create Coupon'}
          loading={isSaving}
          onPress={() => {
            void handleSave();
          }}
          style={styles.halfCol}
        />
      </View>
    </View>
  );
}

export function SuperAdminCouponsScreen() {
  const router = useRouter();
  const sessionToken = useSessionStore((state) => state.session?.token);
  const storeCoupons = useSuperAdminStore((state) => state.coupons);
  const hydrateAdminOverview = useSuperAdminStore(
    (state) => state.hydrateAdminOverview
  );

  const [coupons, setCoupons] = useState<CouponRecord[]>(storeCoupons);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<CouponFilter>('ALL');
  const [formOpen, setFormOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<CouponRecord | null>(null);
  const [busyCouponId, setBusyCouponId] = useState<string | null>(null);

  const loadCoupons = useCallback(async () => {
    setErrorMessage(null);
    setIsLoading(true);
    try {
      const fetched = await superAdminService.fetchCoupons(sessionToken);
      setCoupons(fetched);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Unable to fetch coupons.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [sessionToken]);

  useFocusEffect(
    useCallback(() => {
      void loadCoupons();
    }, [loadCoupons])
  );

  const activeList = coupons.length > 0 || !isLoading ? coupons : storeCoupons;

  const stats = useMemo(() => {
    let active = 0;
    let inactiveOrExpired = 0;
    let totalRedeemed = 0;
    for (const coupon of activeList) {
      totalRedeemed += coupon.usedCount ?? 0;
      if (coupon.isActive && !isCouponExpired(coupon)) {
        active += 1;
      } else {
        inactiveOrExpired += 1;
      }
    }
    return {
      total: activeList.length,
      active,
      inactiveOrExpired,
      totalRedeemed,
    };
  }, [activeList]);

  const filteredCoupons = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return activeList.filter((coupon) => {
      const expired = isCouponExpired(coupon);
      if (filter === 'ACTIVE' && (!coupon.isActive || expired)) return false;
      if (filter === 'PAUSED' && coupon.isActive) return false;
      if (filter === 'EXPIRED' && !expired) return false;
      if (filter === 'GROUP_ONLY' && !coupon.firstGroupOrderOnly) return false;
      if (!query) return true;
      return (
        coupon.code.toLowerCase().includes(query) ||
        coupon.title.toLowerCase().includes(query)
      );
    });
  }, [activeList, filter, searchQuery]);

  const handleSaveCoupon = async (
    payload: UpsertCouponPayload,
    couponId?: string
  ) => {
    if (couponId) {
      await superAdminService.updateCoupon(couponId, payload, sessionToken);
    } else {
      await superAdminService.createCoupon(payload, sessionToken);
    }
    await Promise.all([loadCoupons(), hydrateAdminOverview(sessionToken)]);
  };

  const handleToggle = async (coupon: CouponRecord) => {
    setErrorMessage(null);
    setBusyCouponId(coupon._id);
    try {
      await superAdminService.toggleCouponActive(
        coupon._id,
        !coupon.isActive,
        sessionToken
      );
      await Promise.all([loadCoupons(), hydrateAdminOverview(sessionToken)]);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Unable to update coupon state.'
      );
    } finally {
      setBusyCouponId(null);
    }
  };

  const handleDelete = async (couponId: string) => {
    setErrorMessage(null);
    setBusyCouponId(couponId);
    try {
      await superAdminService.deleteCoupon(couponId, sessionToken);
      await Promise.all([loadCoupons(), hydrateAdminOverview(sessionToken)]);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Unable to delete coupon.'
      );
    } finally {
      setBusyCouponId(null);
    }
  };

  const { refreshing, onRefresh } = useWorkspaceRefresh();

  return (
    <View style={styles.screen}>
      <ContextualHeader
        title="Coupons & Promotions"
        subtitle={`${stats.active} active • ${stats.total} total campaigns`}
        onBack={() => router.back()}
        rightSlot={
          <ActionButton
            label="+ Create"
            compact
            onPress={() => {
              setEditingCoupon(null);
              setFormOpen(true);
            }}
          />
        }
      />

      <View style={styles.controlsBar}>
        <SearchField
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search promo code or campaign title..."
        />
        <FilterChipRow
          options={COUPON_FILTERS}
          selectedId={filter}
          onSelect={(value) => setFilter(value as CouponFilter)}
        />
      </View>

      <RefreshableScrollView refreshing={refreshing} onRefresh={onRefresh} isLoading={isLoading}
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.kpiRow}>
          <MetricCard label="TOTAL" value={String(stats.total)} />
          <MetricCard
            label="ACTIVE"
            value={String(stats.active)}
            valueColor={palette.primary}
          />
          <MetricCard
            label="PAUSED/EXP"
            value={String(stats.inactiveOrExpired)}
            valueColor={palette.accent}
          />
          <MetricCard
            label="REDEEMED"
            value={String(stats.totalRedeemed)}
            valueColor={palette.primary}
          />
        </View>

        {errorMessage ? (
          <View style={styles.errorBanner}>
            <Text style={[typography.bodySm, styles.errorText]}>{errorMessage}</Text>
          </View>
        ) : null}

        {isLoading && activeList.length === 0 ? (
          <View style={styles.loadingCard}>
            <ActivityIndicator color={palette.primary} />
            <Text style={[typography.bodySm, styles.subtitle]}>
              Loading platform coupons...
            </Text>
          </View>
        ) : filteredCoupons.length === 0 ? (
          <EmptyState
            icon="local_offer"
            title="No coupons found"
            description="Create a promotional code or adjust the filter above."
            actionLabel="Create Coupon"
            onActionPress={() => {
              setEditingCoupon(null);
              setFormOpen(true);
            }}
          />
        ) : (
          filteredCoupons.map((coupon) => {
            const expired = isCouponExpired(coupon);
            const usagePercent = clampPercentage(
              coupon.usedCount ?? 0,
              coupon.usageLimit ?? 1
            );
            const discountSummary =
              coupon.discountType === 'PERCENTAGE'
                ? `${coupon.discountValue}% OFF${
                    coupon.maxDiscountAmount
                      ? ` (Up to ${formatRupees(coupon.maxDiscountAmount)})`
                      : ''
                  }`
                : `${formatRupees(coupon.discountValue)} OFF`;

            const badgeTone = expired
              ? 'error'
              : coupon.isActive
                ? 'primary'
                : 'neutral';
            const badgeLabel = expired
              ? 'Expired'
              : coupon.isActive
                ? 'Active'
                : 'Paused';

            return (
              <View key={coupon._id} style={styles.couponCard}>
                <View style={styles.cardHeader}>
                  <View style={styles.codeBadgeRow}>
                    <View style={styles.codeBox}>
                      <Text style={[typography.monoMd, styles.primaryText]}>
                        {coupon.code}
                      </Text>
                    </View>
                    {coupon.firstGroupOrderOnly ? (
                      <StatusBadge label="Group Only" tone="soft" />
                    ) : null}
                  </View>
                  <StatusBadge label={badgeLabel} tone={badgeTone} pill />
                </View>

                <Text style={[typography.titleMd, styles.title]}>
                  {coupon.title}
                </Text>
                <Text style={[typography.labelMd, styles.primaryText]}>
                  {discountSummary}
                </Text>
                <Text style={[typography.bodySm, styles.subtitle]}>
                  {`Min order: ${formatRupees(coupon.minOrderValue)} • Cap/user: ${
                    coupon.perUserLimit
                  } • Expires: ${formatExpiryLabel(coupon.expiresAt)}`}
                </Text>

                <View style={styles.usageBlock}>
                  <View style={styles.usageLabelRow}>
                    <Text style={[typography.bodySm, styles.subtitle]}>Redemptions</Text>
                    <Text style={[typography.labelSm, typography.tabular, styles.title]}>
                      {`${coupon.usedCount ?? 0} / ${coupon.usageLimit}`}
                    </Text>
                  </View>
                  <ProgressBar progressPercent={usagePercent} />
                </View>

                <View style={styles.actionsRow}>
                  <ActionButton
                    label={coupon.isActive ? 'Pause' : 'Activate'}
                    variant="soft"
                    compact
                    loading={busyCouponId === coupon._id}
                    onPress={() => {
                      void handleToggle(coupon);
                    }}
                    style={styles.flexAction}
                  />
                  <ActionButton
                    label="Edit"
                    variant="neutral"
                    compact
                    onPress={() => {
                      setEditingCoupon(coupon);
                      setFormOpen(true);
                    }}
                    style={styles.flexAction}
                  />
                  <ActionButton
                    label="Delete"
                    variant="destructive"
                    compact
                    loading={busyCouponId === coupon._id}
                    onPress={() => {
                      void handleDelete(coupon._id);
                    }}
                    style={styles.flexAction}
                  />
                </View>
              </View>
            );
          })
        )}
      </RefreshableScrollView>

      <BottomSheetModal
        visible={formOpen}
        title={editingCoupon ? `Edit ${editingCoupon.code}` : 'Create Promo Coupon'}
        subtitle="Configure discount rules, caps, and campaign eligibility"
        onClose={() => {
          setFormOpen(false);
          setEditingCoupon(null);
        }}
      >
        {formOpen ? (
          <CouponFormBody
            editingCoupon={editingCoupon}
            onClose={() => {
              setFormOpen(false);
              setEditingCoupon(null);
            }}
            onSubmit={handleSaveCoupon}
          />
        ) : null}
      </BottomSheetModal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.background,
  },
  controlsBar: {
    backgroundColor: palette.surface,
    borderBottomWidth: 1,
    borderBottomColor: palette.outlineVariant,
    paddingHorizontal: spacing.pageMargin,
    paddingBottom: spacing.gutterMd,
    paddingTop: spacing.gutterSm,
    gap: spacing.gutterSm,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.pageMargin,
    gap: spacing.gutterMd,
    paddingBottom: spacing.gutterXl,
  },
  kpiRow: {
    flexDirection: 'row',
    gap: spacing.gutterXs,
  },
  loadingCard: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterLg,
    alignItems: 'center',
    gap: spacing.gutterSm,
    ...cardElevation,
  },
  couponCard: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    gap: spacing.gutterSm,
    ...cardElevation,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  codeBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterXs,
  },
  codeBox: {
    paddingHorizontal: spacing.gutterSm,
    paddingVertical: 4,
    borderRadius: radii.sm,
    backgroundColor: palette.primarySoft,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
  },
  usageBlock: {
    gap: 4,
  },
  usageLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: spacing.gutterXs,
    paddingTop: spacing.gutterXs,
    borderTopWidth: 1,
    borderTopColor: palette.outlineVariant,
  },
  flexAction: {
    flex: 1,
  },
  formBody: {
    gap: spacing.gutterMd,
  },
  fieldGroup: {
    gap: spacing.gutterXs,
  },
  twoColRow: {
    flexDirection: 'row',
    gap: spacing.gutterSm,
  },
  halfCol: {
    flex: 1,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.gutterXs,
  },
  toggleChip: {
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: 8,
    borderRadius: radii.full,
    backgroundColor: palette.surfaceContainerLow,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
  },
  toggleChipActive: {
    backgroundColor: palette.primary,
    borderColor: palette.primary,
  },
  input: {
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.md,
    backgroundColor: palette.surfaceContainerLow,
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: 10,
    color: palette.onSurface,
    fontFamily: 'Inter_500Medium',
    fontSize: 14,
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
  onPrimaryText: {
    color: palette.onPrimary,
  },
  errorBanner: {
    backgroundColor: palette.errorContainer,
    borderRadius: radii.md,
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: spacing.gutterSm,
  },
  errorText: {
    color: palette.error,
  },
});
