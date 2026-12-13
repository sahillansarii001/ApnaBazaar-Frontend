import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ActionButton } from '@/components/ActionButton';
import { AppIcon } from '@/components/AppIcon';
import { ProgressBar } from '@/components/ProgressBar';
import { QuantityStepper } from '@/components/QuantityStepper';
import { ContextualHeader } from '@/components/ScreenHeader';
import { StatusBadge } from '@/components/StatusBadge';
import { stitchImages } from '@/constants/stitchImages';
import { useCustomerStore } from '@/store/customerStore';
import { useSessionStore } from '@/store/sessionStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import { clampPercentage, formatRupees } from '@/utils/formatters';

export function GroupDealDetailsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { dealId } = useLocalSearchParams<{ dealId: string }>();
  const groupDeals = useCustomerStore((state) => state.groupDeals);
  const joinGroupDeal = useCustomerStore((state) => state.joinGroupDeal);
  const session = useSessionStore((state) => state.session);

  const deal = groupDeals.find((item) => item.id === dealId) ?? groupDeals[0];
  const [selectedQty, setSelectedQty] = useState(5);

  const progressPct = clampPercentage(deal.currentQuantity, deal.targetQuantity);
  const remaining = Math.max(0, deal.targetQuantity - deal.currentQuantity);
  const savings = Math.max(0, (deal.regularPrice - deal.currentPrice) * selectedQty);
  const totalPayable = deal.currentPrice * selectedQty;

  const handleShare = async () => {
    await Share.share({
      message: `Join ${deal.title} (${deal.campaignCode}) at ${deal.shopName} on Apna बाजार! Live price: ₹${deal.currentPrice}/${deal.unitLabel}.`,
    }).catch(() => {});
  };

  const handleJoin = () => {
    joinGroupDeal(deal.id, selectedQty, session?.fullName ?? 'Sahil Verma', 'Flat 402');
    router.push('/(customer)/cart');
  };

  return (
    <View style={styles.screen}>
      <ContextualHeader
        title="Rice Group Deal"
        subtitle={`Campaign ${deal.campaignCode}`}
        onBack={() => router.back()}
        rightSlot={
          <Pressable onPress={handleShare} style={styles.shareBtn}>
            <AppIcon name="share" size={16} color={palette.primary} />
            <Text style={[typography.labelMd, styles.primaryText]}>Share</Text>
          </Pressable>
        }
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Product & Shop Hero Card */}
        <View style={styles.card}>
          <View style={styles.heroRow}>
            <Image
              source={stitchImages[deal.imageKey]}
              style={styles.heroImage}
              contentFit="cover"
            />
            <View style={styles.heroMeta}>
              <StatusBadge
                label={`Ends in ${deal.timeRemainingText.replace(' left', ' 18s')}`}
                tone="accent"
                icon="timer"
              />
              <Text style={[typography.titleLg, styles.onSurfaceText]}>{deal.productTitle}</Text>
              <Text style={[typography.bodySm, styles.mutedText]}>
                Fulfilled by <Text style={styles.boldText}>{deal.shopName}</Text> ({deal.distanceKm} km •{' '}
                {deal.shopRating} ★)
              </Text>
            </View>
          </View>

          <View style={styles.creatorBox}>
            <View style={styles.creatorLeft}>
              <View style={styles.creatorAvatar}>
                <Text style={[typography.labelMd, styles.onPrimaryText]}>
                  {deal.creatorInitials}
                </Text>
              </View>
              <View>
                <Text style={[typography.labelMd, styles.onSurfaceText]}>
                  Started by {deal.creatorName}
                </Text>
                <Text style={[typography.bodySm, styles.mutedText]}>{deal.creatorBuilding}</Text>
              </View>
            </View>
            <Text style={[typography.labelSm, styles.primaryText]}>Verified</Text>
          </View>
        </View>

        {/* Live Discount Tier & Progress */}
        <View style={styles.cardLg}>
          <View style={styles.priceSplitRow}>
            <View>
              <Text style={[typography.labelSm, styles.mutedText]}>CURRENT LIVE PRICE</Text>
              <View style={styles.livePriceRow}>
                <Text style={[typography.headlineLg, typography.tabular, styles.primaryText]}>
                  ₹{deal.currentPrice}/{deal.unitLabel}
                </Text>
                <Text style={[typography.bodyMd, typography.tabular, styles.strikePrice]}>
                  ₹{deal.regularPrice}/{deal.unitLabel}
                </Text>
              </View>
            </View>
            <View style={styles.savingsBox}>
              <Text style={[typography.labelSm, styles.mutedText]}>YOUR POTENTIAL SAVINGS</Text>
              <Text style={[typography.titleMd, typography.tabular, styles.primaryText]}>
                Save {formatRupees(savings)} on {selectedQty} {deal.unitLabel}
              </Text>
            </View>
          </View>

          <View style={styles.progressWrap}>
            <View style={styles.progressLabels}>
              <Text style={[typography.labelMd, typography.tabular, styles.onSurfaceText]}>
                {deal.currentQuantity} {deal.unitLabel} combined
              </Text>
              <Text style={[typography.labelMd, typography.tabular, styles.primaryText]}>
                Target: {deal.targetQuantity} {deal.unitLabel} ({remaining} {deal.unitLabel} left)
              </Text>
            </View>
            <ProgressBar progressPercent={progressPct} height={12} />
          </View>

          {/* 4-column Tier Steps */}
          <View style={styles.tierGrid}>
            {deal.tiers.map((tier, idx) => {
              const isCurrent = tier.pricePerUnit === deal.currentPrice;
              const isNextTarget = idx === deal.tiers.length - 1 && !isCurrent;
              return (
                <View
                  key={tier.id}
                  style={[
                    styles.tierTile,
                    isCurrent && styles.tierTileCurrent,
                    isNextTarget && styles.tierTileNext,
                  ]}
                >
                  <Text
                    style={[
                      typography.labelSm,
                      typography.tabular,
                      {
                        color: isCurrent
                          ? palette.onPrimaryContainer
                          : isNextTarget
                            ? palette.onAccentContainer
                            : palette.onSurfaceVariant,
                      },
                    ]}
                  >
                    {tier.rangeLabel}
                  </Text>
                  <Text
                    style={[
                      typography.labelMd,
                      typography.tabular,
                      {
                        color: isCurrent
                          ? palette.onPrimaryContainer
                          : isNextTarget
                            ? palette.onAccentContainer
                            : palette.onSurface,
                      },
                    ]}
                  >
                    ₹{tier.pricePerUnit}
                    {isCurrent ? ' ✓' : ''}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Price Protection Guarantee */}
        <View style={styles.guaranteeCard}>
          <AppIcon name="shield" size={20} color={palette.primary} />
          <View style={styles.guaranteeText}>
            <Text style={[typography.labelLg, styles.guaranteeTitle]}>
              Price Protection Guarantee
            </Text>
            <Text style={[typography.bodySm, styles.guaranteeBody]}>
              If the {deal.targetQuantity} {deal.unitLabel} target is not reached before the deadline, your order stays locked at the achieved ₹{deal.currentPrice}/{deal.unitLabel} tier—you will never be automatically charged a higher price without your explicit consent.
            </Text>
          </View>
        </View>

        {/* Participants List */}
        <View style={styles.card}>
          <View style={styles.participantsHeader}>
            <Text style={[typography.titleMd, styles.onSurfaceText]}>
              Participants ({deal.participantsCount})
            </Text>
            <Text style={[typography.labelMd, typography.tabular, styles.primaryText]}>
              Total: {deal.currentQuantity} {deal.unitLabel}
            </Text>
          </View>

          <View style={styles.participantsList}>
            {deal.participants.map((participant, index) => (
              <View
                key={participant.id}
                style={[
                  styles.participantRow,
                  index > 0 && styles.participantDivider,
                ]}
              >
                <View style={styles.participantLeft}>
                  <View
                    style={[
                      styles.participantAvatar,
                      participant.isCurrentUser && styles.participantAvatarYou,
                    ]}
                  >
                    <Text
                      style={[
                        typography.labelMd,
                        {
                          color: participant.isCurrentUser ? palette.primary : palette.onSurface,
                        },
                      ]}
                    >
                      {participant.initials}
                    </Text>
                  </View>
                  <View>
                    <Text style={[typography.labelMd, styles.onSurfaceText]}>
                      {participant.name}
                    </Text>
                    <Text style={[typography.bodySm, styles.mutedText]}>
                      {participant.flatLabel}
                    </Text>
                  </View>
                </View>
                <Text
                  style={[
                    typography.labelLg,
                    typography.tabular,
                    {
                      color:
                        participant.isCreator || participant.isCurrentUser
                          ? palette.primary
                          : palette.onSurface,
                    },
                  ]}
                >
                  {participant.isCurrentUser ? '+' : ''}
                  {participant.quantity} {participant.unit}
                </Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      {/* Sticky Bottom Action Bar */}
      <View
        style={[
          styles.stickyFooter,
          { paddingBottom: Math.max(insets.bottom, spacing.gutterMd) },
        ]}
      >
        <QuantityStepper
          valueText={`${selectedQty} ${deal.unitLabel}`}
          onDecrement={() => setSelectedQty((q) => Math.max(1, q - 1))}
          onIncrement={() => setSelectedQty((q) => Math.min(50, q + 1))}
          minDisabled={selectedQty <= 1}
        />
        <ActionButton
          label={`Join Group • ${formatRupees(totalPayable)}`}
          onPress={handleJoin}
          style={styles.joinCtaBtn}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.background,
  },
  shareBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: 6,
    borderRadius: radii.full,
    backgroundColor: palette.primarySoft,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.pageMargin,
    gap: spacing.gutterLg,
    paddingBottom: spacing.gutterXl,
  },
  card: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    gap: spacing.gutterMd,
    ...cardElevation,
  },
  cardLg: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterLg,
    gap: spacing.gutterMd,
    ...cardElevation,
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.gutterMd,
  },
  heroImage: {
    width: 96,
    height: 96,
    borderRadius: radii.lg,
    backgroundColor: palette.surfaceContainerLow,
  },
  heroMeta: {
    flex: 1,
    gap: spacing.gutterXs,
  },
  onSurfaceText: {
    color: palette.onSurface,
  },
  mutedText: {
    color: palette.onSurfaceVariant,
  },
  primaryText: {
    color: palette.primary,
  },
  boldText: {
    color: palette.onSurface,
    fontWeight: '600',
  },
  onPrimaryText: {
    color: palette.onPrimary,
  },
  creatorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: palette.surfaceContainerLow,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.md,
    padding: spacing.gutterSm,
  },
  creatorLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
  },
  creatorAvatar: {
    width: 32,
    height: 32,
    borderRadius: radii.full,
    backgroundColor: palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  priceSplitRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  livePriceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.gutterSm,
    marginTop: 2,
  },
  strikePrice: {
    color: palette.onSurfaceVariant,
    textDecorationLine: 'line-through',
  },
  savingsBox: {
    alignItems: 'flex-end',
  },
  progressWrap: {
    gap: spacing.gutterXs,
  },
  progressLabels: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterXs,
  },
  tierGrid: {
    flexDirection: 'row',
    gap: spacing.gutterXs,
    paddingTop: spacing.gutterXs,
  },
  tierTile: {
    flex: 1,
    padding: 6,
    borderRadius: radii.default,
    backgroundColor: palette.surfaceContainerLow,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    alignItems: 'center',
    gap: 2,
  },
  tierTileCurrent: {
    backgroundColor: palette.primaryContainer,
    borderColor: palette.primary,
  },
  tierTileNext: {
    backgroundColor: palette.accentContainer,
    borderColor: palette.accent,
  },
  guaranteeCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.gutterSm,
    backgroundColor: palette.primarySoft,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
  },
  guaranteeText: {
    flex: 1,
    gap: 4,
  },
  guaranteeTitle: {
    color: palette.onPrimaryContainer,
  },
  guaranteeBody: {
    color: palette.onPrimaryContainer,
  },
  participantsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  participantsList: {
    gap: 0,
  },
  participantRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.gutterSm,
  },
  participantDivider: {
    borderTopWidth: 1,
    borderTopColor: palette.outlineVariant,
  },
  participantLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
  },
  participantAvatar: {
    width: 32,
    height: 32,
    borderRadius: radii.full,
    backgroundColor: palette.surfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
  },
  participantAvatarYou: {
    backgroundColor: palette.primarySoft,
  },
  stickyFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterMd,
    backgroundColor: palette.surface,
    borderTopWidth: 1,
    borderTopColor: palette.outlineVariant,
    paddingHorizontal: spacing.pageMargin,
    paddingTop: spacing.gutterMd,
  },
  joinCtaBtn: {
    flex: 1,
  },
});
