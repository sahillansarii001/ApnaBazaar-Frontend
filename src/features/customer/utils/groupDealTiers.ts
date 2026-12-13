import type { GroupDeal, GroupDiscountTier, GroupParticipant, ProductItem } from '@/types/domain';
import { formatInitials } from '@/utils/formatters';

interface BuildGroupDealInput {
  product: ProductItem;
  targetQuantity: number;
  initialQuantity: number;
  buildingName: string;
  creatorName: string;
  fallbackTiers: GroupDiscountTier[];
}

export function resolveTierUnitPrice(
  tiers: GroupDiscountTier[],
  totalCommittedQuantity: number,
  currentUnitPrice: number
): number {
  const unlockedTier = [...tiers]
    .reverse()
    .find((tier) => totalCommittedQuantity >= tier.minQuantity);
  return unlockedTier ? unlockedTier.pricePerUnit : currentUnitPrice;
}

/** Applies a neighbor's commitment to an existing group deal and unlocks lower pricing tiers when crossed. */
export function applyGroupDealContribution(
  deal: GroupDeal,
  quantityToAdd: number,
  participantName: string,
  flatLabel: string
): GroupDeal {
  const nextCommittedQuantity = deal.currentQuantity + quantityToAdd;
  const unlockedPrice = resolveTierUnitPrice(deal.tiers, nextCommittedQuantity, deal.currentPrice);
  const existingUserEntry = deal.participants.find((participant) => participant.isCurrentUser);

  const updatedParticipants: GroupParticipant[] = existingUserEntry
    ? deal.participants.map((participant) =>
        participant.isCurrentUser
          ? {
              ...participant,
              quantity: participant.quantity + quantityToAdd,
              flatLabel: `${flatLabel} • Joined`,
              joinedAgoText: 'Just now',
            }
          : participant
      )
    : [
        ...deal.participants,
        {
          id: `participant-${Date.now()}`,
          name: `${participantName} (You)`,
          initials: formatInitials(participantName),
          flatLabel: `${flatLabel} • Joined`,
          joinedAgoText: 'Just now',
          quantity: quantityToAdd,
          unit: deal.unitLabel,
          isCurrentUser: true,
        },
      ];

  return {
    ...deal,
    currentQuantity: nextCommittedQuantity,
    currentPrice: unlockedPrice,
    participantsCount: existingUserEntry ? deal.participantsCount : deal.participantsCount + 1,
    joinedByCurrentUser: true,
    userCommittedQuantity: deal.userCommittedQuantity + quantityToAdd,
    participants: updatedParticipants,
  };
}

export function buildGroupDealRecord({
  product,
  targetQuantity,
  initialQuantity,
  buildingName,
  creatorName,
  fallbackTiers,
}: BuildGroupDealInput): GroupDeal {
  const primaryPackLabel = product.packOptions[0]?.weightText ?? '1 kg';
  const resolvedTiers = product.discountTiers.length > 0 ? product.discountTiers : fallbackTiers;
  const startingPrice = product.discountTiers[1]?.pricePerUnit ?? product.price;
  const bestTierPrice =
    product.discountTiers[product.discountTiers.length - 1]?.pricePerUnit ??
    Math.max(10, product.price - 10);

  return {
    id: `deal-${Date.now()}`,
    campaignCode: `#GRP-${Math.floor(4100 + Math.random() * 800)}`,
    title: `${product.name} (${primaryPackLabel})`,
    productId: product.id,
    productTitle: `${product.name} (${primaryPackLabel})`,
    shopId: product.shopId,
    shopName: product.shopName,
    distanceKm: 0.4,
    shopRating: 4.8,
    imageKey: product.imageKey,
    unitLabel: product.unitLabel,
    currentQuantity: initialQuantity,
    targetQuantity,
    participantsCount: 1,
    timeRemainingText: '06h 00m left',
    currentPrice: startingPrice,
    regularPrice: product.mrp,
    nextTierPrice: bestTierPrice,
    nextTierThresholdText: `Next tier at ${targetQuantity} ${product.unitLabel}`,
    creatorName,
    creatorInitials: formatInitials(creatorName),
    creatorBuilding: buildingName,
    tiers: resolvedTiers,
    isNearby: true,
    joinedByCurrentUser: true,
    userCommittedQuantity: initialQuantity,
    createdByCurrentUser: true,
    participants: [
      {
        id: `creator-${Date.now()}`,
        name: `${creatorName} (Creator)`,
        initials: formatInitials(creatorName),
        flatLabel: 'Flat 402 • Just now',
        joinedAgoText: 'Just now',
        quantity: initialQuantity,
        unit: product.unitLabel,
        isCreator: true,
        isCurrentUser: true,
      },
    ],
  };
}
