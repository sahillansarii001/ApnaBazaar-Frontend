import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { ActionButton } from '@/components/buttons/ActionButton';
import { QuantityStepper } from '@/components/buttons/QuantityStepper';
import { AppIcon } from '@/components/common/AppIcon';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ContextualHeader } from '@/components/navigation/ContextualHeader';
import { StickyFooterBar } from '@/components/navigation/StickyFooterBar';
import { stitchImages } from '@/constants/stitchImages';
import { DealParticipantsListCard } from '@/features/customer/components/DealParticipantsListCard';
import { DealTierBreakdownCard } from '@/features/customer/components/DealTierBreakdownCard';
import { PriceProtectionNoticeCard } from '@/features/customer/components/PriceProtectionNoticeCard';
import { useCustomerStore } from '@/store/customerStore';
import { useSessionStore } from '@/store/sessionStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import { formatRupees, formatUnitRate } from '@/utils/formatters';

export function GroupDealDetailsScreen() {
  const router = useRouter();
  const { dealId } = useLocalSearchParams<{ dealId: string }>();
  const groupDeals = useCustomerStore((state) => state.groupDeals);
  const joinGroupDeal = useCustomerStore((state) => state.joinGroupDeal);
  const session = useSessionStore((state) => state.session);

  const selectedDeal = groupDeals.find((deal) => deal.id === dealId) ?? groupDeals[0];
  const [selectedQuantity, setSelectedQuantity] = useState(5);

  const estimatedSavings = Math.max(
    0,
    (selectedDeal.regularPrice - selectedDeal.currentPrice) * selectedQuantity
  );
  const payableAmount = selectedDeal.currentPrice * selectedQuantity;

  const handleShareDeal = async () => {
    await Share.share({
      message: `Join ${selectedDeal.title} (${selectedDeal.campaignCode}) at ${selectedDeal.shopName} on Apna बाजार! Live price: ${formatUnitRate(selectedDeal.currentPrice, selectedDeal.unitLabel)}.`,
    }).catch(() => {});
  };

  const handleJoinDeal = () => {
    joinGroupDeal(
      selectedDeal.id,
      selectedQuantity,
      session?.fullName ?? 'Sahil Verma',
      'Flat 402'
    );
    router.push('/(customer)/cart');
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

      <ScrollView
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
              <View>
                <Text style={[typography.labelMd, styles.onSurfaceText]}>
                  Started by {selectedDeal.creatorName}
                </Text>
                <Text style={[typography.bodySm, styles.mutedText]}>
                  {selectedDeal.creatorBuilding}
                </Text>
              </View>
            </View>
            <Text style={[typography.labelSm, styles.primaryText]}>Verified</Text>
          </View>
        </View>

        <DealTierBreakdownCard
          deal={selectedDeal}
          selectedQuantity={selectedQuantity}
          estimatedSavings={estimatedSavings}
        />

        <PriceProtectionNoticeCard deal={selectedDeal} />

        <DealParticipantsListCard deal={selectedDeal} />
      </ScrollView>

      <StickyFooterBar>
        <QuantityStepper
          valueText={`${selectedQuantity} ${selectedDeal.unitLabel}`}
          onDecrement={() => setSelectedQuantity((quantity) => Math.max(1, quantity - 1))}
          onIncrement={() => setSelectedQuantity((quantity) => Math.min(50, quantity + 1))}
          minDisabled={selectedQuantity <= 1}
        />
        <ActionButton
          label={`Join Group • ${formatRupees(payableAmount)}`}
          onPress={handleJoinDeal}
          style={styles.joinButton}
        />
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
    backgroundColor: palette.surfaceContainerLow,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.md,
    padding: spacing.gutterSm,
  },
  creatorIdentity: {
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
  joinButton: {
    flex: 1,
  },
});
