import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconCircleButton } from '@/components/buttons/IconCircleButton';
import { AppIcon } from '@/components/common/AppIcon';
import { BrandLockup } from '@/components/common/BrandLockup';
import { SearchField } from '@/components/forms/SearchField';
import { palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';

interface CustomerHomeHeaderProps {
  customerFirstName: string;
  buildingName: string;
  flatDetail: string;
  cartCount: number;
  searchQuery: string;
  onSearchChange: (text: string) => void;
  onSubmitSearch: () => void;
  onOpenFilter: () => void;
  onOpenAddressSheet: () => void;
  onOpenCart: () => void;
  onOpenNotifications: () => void;
}

export function CustomerHomeHeader({
  customerFirstName,
  buildingName,
  flatDetail,
  cartCount,
  searchQuery,
  onSearchChange,
  onSubmitSearch,
  onOpenFilter,
  onOpenAddressSheet,
  onOpenCart,
  onOpenNotifications,
}: CustomerHomeHeaderProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.stickyHeader, { paddingTop: Math.max(insets.top, 10) }]}>
      <View style={styles.topLocationRow}>
        <Pressable
          onPress={onOpenAddressSheet}
          style={styles.locationSelector}
          accessibilityRole="button"
          accessibilityLabel="Change delivery building"
        >
          <View style={styles.locationPinBox}>
            <AppIcon name="location_on" size={20} color={palette.primary} />
          </View>
          <View style={styles.locationDetails}>
            <View style={styles.locationTitleRow}>
              <Text style={[typography.labelMd, styles.buildingTitle]} numberOfLines={1}>
                {buildingName}
              </Text>
              <AppIcon name="keyboard_arrow_down" size={16} color={palette.primary} />
            </View>
            <Text style={[typography.bodySm, styles.flatSubtitle]} numberOfLines={1}>
              {flatDetail}
            </Text>
          </View>
        </Pressable>

        <View style={styles.headerActionButtons}>
          <IconCircleButton
            icon="shopping_bag"
            onPress={onOpenCart}
            accessibilityLabel={`Open Multi-Shop Cart with ${cartCount} items`}
            badgeCount={cartCount}
          />
          <IconCircleButton
            icon="notifications"
            onPress={onOpenNotifications}
            accessibilityLabel="Notifications"
            showDot
          />
          <BrandLockup />
        </View>
      </View>

      <View style={styles.greetingRow}>
        <View style={styles.greetingTextBlock}>
          <Text style={[typography.headlineMd, styles.greetingTitle]}>
            Good Morning, {customerFirstName}
          </Text>
          <Text style={[typography.bodySm, styles.taglineText]}>
            Har Zaroorat Ka Ek Bazaar
          </Text>
        </View>
      </View>

      <SearchField
        value={searchQuery}
        onChangeText={onSearchChange}
        placeholder="Search groceries, products or shops"
        showFilterButton
        onFilterPress={onOpenFilter}
        onSubmitEditing={onSubmitSearch}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  stickyHeader: {
    backgroundColor: palette.surface,
    borderBottomWidth: 1,
    borderBottomColor: palette.outlineVariant,
    paddingHorizontal: spacing.pageMargin,
    paddingBottom: spacing.gutterMd,
    gap: spacing.gutterMd,
  },
  topLocationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  locationSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
    flex: 1,
    minWidth: 0,
  },
  locationPinBox: {
    width: 36,
    height: 36,
    borderRadius: radii.default,
    backgroundColor: palette.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  locationDetails: {
    flex: 1,
    minWidth: 0,
  },
  locationTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  buildingTitle: {
    color: palette.primary,
    flexShrink: 1,
  },
  flatSubtitle: {
    color: palette.onSurfaceVariant,
  },
  headerActionButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
  },
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  greetingTextBlock: {
    flex: 1,
  },
  greetingTitle: {
    color: palette.onSurface,
  },
  taglineText: {
    color: palette.onSurfaceVariant,
  },
});
