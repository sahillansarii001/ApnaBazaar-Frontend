import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ActionButton } from '@/components/buttons/ActionButton';
import { LaunchVendorDealSheet } from '@/features/vendor/components/LaunchVendorDealSheet';
import { VendorActiveDealCard } from '@/features/vendor/components/VendorActiveDealCard';
import { useVendorStore } from '@/store/vendorStore';
import { palette, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import { RefreshableScrollView } from '@/components/common/RefreshableScrollView';
import { useWorkspaceRefresh } from '@/hooks/useWorkspaceRefresh';

export function VendorGroupDealsScreen() {
  const insets = useSafeAreaInsets();
  const deals = useVendorStore((state) => state.deals);
  const products = useVendorStore((state) => state.products);
  const createDeal = useVendorStore((state) => state.createDeal);
  const [isLaunchSheetOpen, setIsLaunchSheetOpen] = useState(false);

  const { refreshing, onRefresh, isLoading } = useWorkspaceRefresh();


  return (
    <View style={styles.screenContainer}>
      <View style={[styles.stickyHeader, { paddingTop: Math.max(insets.top, 10) }]}>
        <View style={styles.headerTitleBlock}>
          <Text style={[typography.headlineMd, styles.titleText]}>Group Deals</Text>
          <Text style={[typography.bodySm, typography.tabular, styles.subtitleText]}>
            {deals.length} live {deals.length === 1 ? 'campaign' : 'campaigns'} •{' '}
            {deals.reduce((sum, deal) => sum + deal.participantsCount, 0)}{' '}
            {deals.reduce((sum, deal) => sum + deal.participantsCount, 0) === 1
              ? 'buyer'
              : 'buyers'}
          </Text>
        </View>
        <ActionButton
          label="Create Deal"
          icon="add"
          compact
          onPress={() => setIsLaunchSheetOpen(true)}
        />
      </View>

      <RefreshableScrollView refreshing={refreshing} onRefresh={onRefresh} isLoading={isLoading}
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {deals.map((deal, dealIndex) => (
          <VendorActiveDealCard
            key={deal.id}
            deal={deal}
            showTierMatrix={dealIndex === 0}
          />
        ))}
      </RefreshableScrollView>

      <LaunchVendorDealSheet
        visible={isLaunchSheetOpen}
        products={products}
        onPublishDeal={(values) => {
          void createDeal(values);
        }}
        onClose={() => setIsLaunchSheetOpen(false)}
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  headerTitleBlock: {
    flex: 1,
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
    gap: spacing.gutterMd,
    paddingBottom: spacing.gutterXl,
  },
});
