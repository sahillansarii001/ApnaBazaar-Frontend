import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { ActionButton } from '@/components/buttons/ActionButton';
import { QuantityStepper } from '@/components/buttons/QuantityStepper';
import { AppIcon } from '@/components/common/AppIcon';
import { EmptyState } from '@/components/common/EmptyState';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ContextualHeader } from '@/components/navigation/ContextualHeader';
import { StickyFooterBar } from '@/components/navigation/StickyFooterBar';
import { appEnv } from '@/constants/env';
import { stitchImages } from '@/constants/stitchImages';
import { DealParticipantsListCard } from '@/features/customer/components/DealParticipantsListCard';
import { DealTierBreakdownCard } from '@/features/customer/components/DealTierBreakdownCard';
import { PriceProtectionNoticeCard } from '@/features/customer/components/PriceProtectionNoticeCard';
import { customerService } from '@/services/customerService';
import { subscribeToGroupDealRoom } from '@/services/socketClient';
import { useCustomerStore } from '@/store/customerStore';
import { useSessionStore } from '@/store/sessionStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import { formatRupees, formatUnitRate } from '@/utils/formatters';
import { RefreshableScrollView } from '@/components/common/RefreshableScrollView';
import { useWorkspaceRefresh } from '@/hooks/useWorkspaceRefresh';

export function GroupDealDetailsScreen() {
  const { refreshing, onRefresh, isLoading } = useWorkspaceRefresh();

  const router = useRouter();
  const { dealId } = useLocalSearchParams<{ dealId: string }>();
  const groupDeals = useCustomerStore((state) => state.groupDeals);
  const joinGroupDeal = useCustomerStore((state) => state.joinGroupDeal);
  const finishGroupDeal = useCustomerStore((state) => state.finishGroupDeal);
  const session = useSessionStore((state) => state.session);
  const requestSignInForAction = useSessionStore((state) => state.requestSignInForAction);

  const selectedDeal = groupDeals.find((deal) => deal.id === dealId) ?? groupDeals[0];
  const [selectedQuantity, setSelectedQuantity] = useState(5);
  const [isJoining, setIsJoining] = useState(false);
  const [isFinishing, setIsFinishing] = useState(false);
  const [joinError, setJoinError] = useState<string | null>(null);
  const [joinMessage, setJoinMessage] = useState<string | null>(null);

  useEffect(() => {
    if (selectedDeal?.id) {
      subscribeToGroupDealRoom(selectedDeal.id);
    }
  }, [selectedDeal?.id]);

  if (!selectedDeal) {
    return (
      <View style={styles.screenContainer}>
        <ContextualHeader title="Group Deal" onBack={() => router.back()} />
        <EmptyState
          icon="group"
          title="Group deal unavailable"
          description="Browse active neighbourhood group deals to join a campaign."
          actionLabel="Browse Group Deals"
          onActionPress={() => router.replace('/(customer)/group-deals')}
        />
      </View>
    );
  }

  const estimatedSavings = Math.max(
    0,
    (selectedDeal.regularPrice - selectedDeal.currentPrice) * selectedQuantity
  );
  const payableAmount = selectedDeal.currentPrice * selectedQuantity;
  const currentParticipant = selectedDeal.participants.find(
    (participant) => participant.isCurrentUser
  );
  const isCurrentUserDone = Boolean(currentParticipant?.isOrderDone);
  const finishedCount =
    selectedDeal.finishedParticipantsCount ??
    selectedDeal.participants.filter((participant) => participant.isOrderDone).length;

  const handleShareDeal = async () => {
    let shareSuffix = '';
    if (!appEnv.useMockData) {
      try {
        const invite = await customerService.fetchDealShareInvite(
          selectedDeal.id,
          session?.token
        );
        shareSuffix = ` Invite: ${invite.shareUrl}`;
      } catch {
        shareSuffix = '';
      }
    }
    await Share.share({
      message: `Join ${selectedDeal.title} (${selectedDeal.campaignCode}) at ${selectedDeal.shopName} on Apna बाजार! Live price: ${formatUnitRate(selectedDeal.currentPrice, selectedDeal.unitLabel)}.${shareSuffix}`,
    }).catch(() => {});
  };

  const handleJoinDeal = async () => {
    if (!session) {
      requestSignInForAction({
        redirectRoute: `/(customer)/group-deals/${selectedDeal.id}`,
        reason: 'Sign in with your Apna बाजार account to join this group order.',
      });
      router.push('/(auth)/role-portal');
      return;
    }

    setJoinError(null);
    setJoinMessage(null);
    setIsJoining(true);
    try {
      await joinGroupDeal(
        selectedDeal.id,
        selectedQuantity,
        session?.fullName ?? 'Sahil Verma',
        'Flat 402'
      );
      setJoinMessage('Items added to your group order. Select Done Adding when finished.');
    } catch (error) {
      setJoinError(
        error instanceof Error ? error.message : 'Unable to join group deal right now.'
      );
    } finally {
      setIsJoining(false);
    }
  };

  const handleFinishAdding = async () => {
    setJoinError(null);
    setJoinMessage(null);
    setIsFinishing(true);
    try {
      await finishGroupDeal(selectedDeal.id);
      setJoinMessage('You finished adding items. The building admin can place the final order.');
    } catch (error) {
      setJoinError(
        error instanceof Error ? error.message : 'Unable to finish group order right now.'
      );
    } finally {
      setIsFinishing(false);
    }
  };


  return (
    <View style={styles.screenContainer}>
      <ContextualHeader
        title="Rice Group Deal"
        subtitle={`Campaign ${selectedDeal.campaignCode}`}
        onBack={() => router.back()}
        rightSlot={
          <Pressable onPress={handleShareDeal} style={styles.shareButton}>
            <AppIcon name="share" size={16} color={palette.primary} />
            <Text style={[typography.labelMd, styles.primaryText]}>Share</Text>
          </Pressable>
        }
      />

      <RefreshableScrollView refreshing={refreshing} onRefresh={onRefresh} isLoading={isLoading}
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroCard}>
          <View style={styles.heroRow}>
            <Image
              source={stitchImages[selectedDeal.imageKey]}
              style={styles.heroImage}
              contentFit="cover"
            />
            <View style={styles.heroMetadata}>
              <StatusBadge
                label={`Ends in ${selectedDeal.timeRemainingText.replace(' left', ' 18s')}`}
                tone="accent"
                icon="timer"
              />
              <Text style={[typography.titleLg, styles.onSurfaceText]}>
                {selectedDeal.productTitle}
              </Text>
              <Text style={[typography.bodySm, styles.mutedText]}>
                Fulfilled by <Text style={styles.shopNameHighlight}>{selectedDeal.shopName}</Text> (
                {selectedDeal.distanceKm} km • {selectedDeal.shopRating} ★)
              </Text>
            </View>
          </View>

          <View style={styles.creatorBox}>
            <View style={styles.creatorIdentity}>
              <View style={styles.creatorAvatar}>
                <Text style={[typography.labelMd, styles.onPrimaryText]}>
                  {selectedDeal.creatorInitials}
                </Text>
              </View>
              <View style={styles.creatorTextCol}>
                <Text style={[typography.labelMd, styles.onSurfaceText]} numberOfLines={1}>
                  Started by {selectedDeal.creatorName}
                </Text>
                <Text style={[typography.bodySm, styles.mutedText]} numberOfLines={1}>
                  {selectedDeal.creatorBuilding}
                </Text>
              </View>
            </View>
            <Text style={[typography.labelSm, styles.primaryText, styles.verifiedBadgeText]}>
              Verified
            </Text>
          </View>
        </View>

        <DealTierBreakdownCard
          deal={selectedDeal}
          selectedQuantity={selectedQuantity}
          estimatedSavings={estimatedSavings}
        />

        <PriceProtectionNoticeCard deal={selectedDeal} />

        <DealParticipantsListCard deal={selectedDeal} />
        <Text style={[typography.bodySm, styles.mutedText]}>
          {finishedCount} of {selectedDeal.participantsCount}{' '}
          {selectedDeal.participantsCount === 1 ? 'resident has' : 'residents have'} finished adding
          items.
        </Text>
        {joinMessage ? (
          <View style={styles.successBanner}>
            <Text style={[typography.bodySm, styles.successBannerText]}>{joinMessage}</Text>
          </View>
        ) : null}
        {joinError ? (
          <View style={styles.errorBanner}>
            <Text style={[typography.bodySm, styles.errorBannerText]}>{joinError}</Text>
          </View>
        ) : null}
      </RefreshableScrollView>

      <StickyFooterBar>
        <QuantityStepper
          valueText={`${selectedQuantity} ${selectedDeal.unitLabel}`}
          onDecrement={() => setSelectedQuantity((quantity) => Math.max(1, quantity - 1))}
          onIncrement={() => setSelectedQuantity((quantity) => Math.min(50, quantity + 1))}
          minDisabled={selectedQuantity <= 1}
        />
        <View style={styles.footerActions}>
          <ActionButton
            label={
              selectedDeal.joinedByCurrentUser
                ? `Update Group Order • ${formatRupees(payableAmount)}`
                : `Add to Group Order • ${formatRupees(payableAmount)}`
            }
            loading={isJoining}
            onPress={handleJoinDeal}
            style={styles.joinButton}
          />
          {selectedDeal.joinedByCurrentUser ? (
            <ActionButton
              label={isCurrentUserDone ? 'Done Adding ✓' : 'Done Adding'}
              variant="secondary"
              loading={isFinishing}
              disabled={isCurrentUserDone || isFinishing}
              onPress={() => void handleFinishAdding()}
              style={styles.joinButton}
            />
          ) : null}
        </View>
      </StickyFooterBar>
    </View>
  );
}

const styles = StyleSheet.create({
  screenContainer: {
    flex: 1,
    backgroundColor: palette.background,
  },
  shareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: 6,
    borderRadius: radii.full,
    backgroundColor: palette.primarySoft,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.pageMargin,
    gap: spacing.gutterLg,
    paddingBottom: spacing.gutterXl,
  },
  heroCard: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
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
  heroMetadata: {
    flex: 1,
    minWidth: 0,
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
  shopNameHighlight: {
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
    gap: spacing.gutterSm,
    backgroundColor: palette.surfaceContainerLow,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.md,
    padding: spacing.gutterSm,
  },
  creatorIdentity: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
  },
  creatorTextCol: {
    flex: 1,
    minWidth: 0,
  },
  verifiedBadgeText: {
    flexShrink: 0,
  },
  creatorAvatar: {
    width: 32,
    height: 32,
    borderRadius: radii.full,
    backgroundColor: palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  joinButton: {
    flex: 1,
  },
  footerActions: {
    flex: 1,
    gap: spacing.gutterXs,
  },
  successBanner: {
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: palette.primary,
    backgroundColor: palette.primarySoft,
    padding: spacing.gutterSm,
  },
  successBannerText: {
    color: palette.primary,
  },
  errorBanner: {
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: palette.error,
    backgroundColor: palette.errorContainer,
    padding: spacing.gutterSm,
  },
  errorBannerText: {
    color: palette.error,
  },
});
