import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ActionButton } from '@/components/buttons/ActionButton';
import { AppIcon } from '@/components/common/AppIcon';
import { EmptyState } from '@/components/common/EmptyState';
import { FilterChipRow } from '@/components/forms/FilterChipRow';
import {
  CreateGroupDealSheet,
  type CreateGroupDealValues,
} from '@/features/customer/components/CreateGroupDealSheet';
import { GroupDealFeedCard } from '@/features/customer/components/GroupDealFeedCard';
import { useCustomerStore } from '@/store/customerStore';
import { useSessionStore } from '@/store/sessionStore';
import { palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import { RefreshableScrollView } from '@/components/common/RefreshableScrollView';
import { useWorkspaceRefresh } from '@/hooks/useWorkspaceRefresh';

const DEAL_FILTER_TABS = [
  { id: 'all', label: 'All Deals' },
  { id: 'nearby', label: 'Nearby' },
  { id: 'my', label: 'My Groups' },
  { id: 'created', label: 'Created' },
];

export function GroupDealsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const selectedAddress = useSessionStore((state) => state.selectedAddress);
  const session = useSessionStore((state) => state.session);
  const requestSignInForAction = useSessionStore((state) => state.requestSignInForAction);
  const products = useCustomerStore((state) => state.products);
  const groupDeals = useCustomerStore((state) => state.groupDeals);
  const createGroupDeal = useCustomerStore((state) => state.createGroupDeal);

  const [selectedFilterTab, setSelectedFilterTab] = useState('all');
  const [isCreateSheetOpen, setIsCreateSheetOpen] = useState(false);
  const [isCreatingDeal, setIsCreatingDeal] = useState(false);
  const [createDealError, setCreateDealError] = useState<string | null>(null);

  const visibleDeals = useMemo(() => {
    if (selectedFilterTab === 'nearby') {
      return groupDeals.filter((deal) => deal.isNearby);
    }
    if (selectedFilterTab === 'my') {
      return groupDeals.filter((deal) => deal.joinedByCurrentUser);
    }
    if (selectedFilterTab === 'created') {
      return groupDeals.filter((deal) => deal.createdByCurrentUser);
    }
    return groupDeals;
  }, [selectedFilterTab, groupDeals]);

  const handleOpenCreateGroup = () => {
    if (!session) {
      requestSignInForAction({
        redirectRoute: '/(customer)/group-deals',
        reason: 'Sign in with your Apna बाजार account to start a new neighbourhood group deal.',
      });
      router.push('/(auth)/role-portal');
      return;
    }
    setIsCreateSheetOpen(true);
  };

  const handleCreateGroupDeal = async (formValues: CreateGroupDealValues) => {
    setCreateDealError(null);
    setIsCreatingDeal(true);
    try {
      const createdDeal = await createGroupDeal({
        productId: formValues.productId,
        targetQuantity: formValues.targetQuantity,
        initialQuantity: formValues.initialQuantity,
        buildingName: selectedAddress.buildingName,
        creatorName: session?.fullName ?? 'Sahil Verma',
      });
      setIsCreateSheetOpen(false);
      setSelectedFilterTab('created');
      router.push(`/(customer)/group-deals/${createdDeal.id}`);
    } catch (error) {
      setCreateDealError(
        error instanceof Error ? error.message : 'Unable to create group deal right now.'
      );
    } finally {
      setIsCreatingDeal(false);
    }
  };

  const { refreshing, onRefresh, isLoading } = useWorkspaceRefresh();


  return (
    <View style={styles.screenContainer}>
      <View style={[styles.stickyHeader, { paddingTop: Math.max(insets.top, 10) }]}>
        <View style={styles.headerTopRow}>
          <View style={styles.headerTitleBlock}>
            <Text style={[typography.headlineMd, styles.titleText]}>Group Deals</Text>
            <Text style={[typography.bodySm, styles.subtitleText]} numberOfLines={1}>
              Team up at {selectedAddress.buildingName}
            </Text>
          </View>
          <ActionButton
            label="Create Group"
            icon="add"
            compact
            onPress={handleOpenCreateGroup}
          />
        </View>

        <FilterChipRow
          options={DEAL_FILTER_TABS}
          selectedId={selectedFilterTab}
          onSelect={setSelectedFilterTab}
          equalWidthGrid
        />
      </View>

      <RefreshableScrollView refreshing={refreshing} onRefresh={onRefresh} isLoading={isLoading}
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.eligibilityBanner}>
          <AppIcon name="verified" size={20} color={palette.primary} filled />
          <Text style={[typography.bodySm, styles.eligibilityBannerText]}>
            Quantities combine only for the same eligible shop, product &amp; campaign. Each customer pays individually.
          </Text>
        </View>

        {selectedFilterTab === 'nearby' ? (
          <Text style={[typography.bodyMd, styles.contextCaption]}>
            Showing deals within 500m of {selectedAddress.buildingName}.
          </Text>
        ) : null}

        {selectedFilterTab === 'my' && visibleDeals.length > 0 ? (
          <Text style={[typography.bodyMd, styles.contextCaption]}>
            You have joined {visibleDeals.length} active group deal (
            {visibleDeals[0].title} — {visibleDeals[0].userCommittedQuantity}{' '}
            {visibleDeals[0].unitLabel}).
          </Text>
        ) : null}

        {visibleDeals.length === 0 ? (
          <EmptyState
            icon="group_add"
            title="No groups created yet"
            description="Start a group order for your building and share the QR code with neighbours."
            actionLabel="Create Group"
            onActionPress={handleOpenCreateGroup}
          />
        ) : (
          visibleDeals.map((deal) => (
            <GroupDealFeedCard
              key={deal.id}
              deal={deal}
              onJoinPress={(dealId) => router.push(`/(customer)/group-deals/${dealId}`)}
            />
          ))
        )}
      </RefreshableScrollView>

      <CreateGroupDealSheet
        visible={isCreateSheetOpen}
        buildingName={selectedAddress.buildingName}
        eligibleProducts={products}
        isSubmitting={isCreatingDeal}
        errorMessage={createDealError}
        onCreateDeal={handleCreateGroupDeal}
        onClose={() => {
          setCreateDealError(null);
          setIsCreateSheetOpen(false);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screenContainer: {
    flex: 1,
    backgroundColor: palette.background,
  },
  stickyHeader: {
    backgroundColor: palette.surface,
    borderBottomWidth: 1,
    borderBottomColor: palette.outlineVariant,
    paddingHorizontal: spacing.pageMargin,
    paddingBottom: spacing.gutterMd,
    gap: spacing.gutterMd,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  headerTitleBlock: {
    flex: 1,
    minWidth: 0,
  },
  titleText: {
    color: palette.onSurface,
  },
  subtitleText: {
    color: palette.onSurfaceVariant,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.pageMargin,
    gap: spacing.gutterLg,
    paddingBottom: spacing.gutterXl,
  },
  eligibilityBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.gutterSm,
    backgroundColor: palette.primarySoft,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
  },
  eligibilityBannerText: {
    flex: 1,
    color: palette.onPrimaryContainer,
  },
  contextCaption: {
    color: palette.onSurfaceVariant,
  },
});
