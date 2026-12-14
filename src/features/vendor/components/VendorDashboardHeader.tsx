import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconCircleButton } from '@/components/buttons/IconCircleButton';
import { stitchImages } from '@/constants/stitchImages';
import { useSessionStore } from '@/store/sessionStore';
import { palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';

interface VendorDashboardHeaderProps {
  isShopOpen: boolean;
  onToggleShopOpen: () => void;
  onOpenNotifications: () => void;
}

export function VendorDashboardHeader({
  isShopOpen,
  onToggleShopOpen,
  onOpenNotifications,
}: VendorDashboardHeaderProps) {
  const insets = useSafeAreaInsets();
  const session = useSessionStore((state) => state.session);
  const shopName = session?.fullName ?? 'My Shop';

  return (
    <View style={[styles.headerContainer, { paddingTop: Math.max(insets.top, 10) }]}>
      <View style={styles.headerLeft}>
        <Image
          source={stitchImages.sharmaGrocery}
          style={styles.shopAvatar}
          contentFit="cover"
        />
        <View style={styles.shopTitleBlock}>
          <Text style={[typography.bodySm, styles.subtitleText]}>Good Morning!</Text>
          <Text style={[typography.titleMd, styles.titleText]} numberOfLines={1}>
            {shopName}
          </Text>
        </View>
      </View>

      <View style={styles.headerRight}>
        <Pressable onPress={onToggleShopOpen} style={styles.shopStatusButton}>
          <View
            style={[
              styles.statusDot,
              { backgroundColor: isShopOpen ? palette.secondary : palette.error },
            ]}
          />
          <Text
            style={[
              typography.labelSm,
              { color: isShopOpen ? palette.primary : palette.error },
            ]}
          >
            {isShopOpen ? 'Open' : 'Closed'}
          </Text>
        </Pressable>
        <IconCircleButton
          icon="notifications"
          onPress={onOpenNotifications}
          accessibilityLabel="Notifications"
          showDot
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  headerContainer: {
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
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
    flex: 1,
    minWidth: 0,
  },
  shopAvatar: {
    width: 40,
    height: 40,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
  },
  shopTitleBlock: {
    flex: 1,
    minWidth: 0,
  },
  titleText: {
    color: palette.onSurface,
  },
  subtitleText: {
    color: palette.onSurfaceVariant,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
  },
  shopStatusButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.gutterSm,
    paddingVertical: 6,
    borderRadius: radii.full,
    backgroundColor: palette.primarySoft,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: radii.full,
  },
});
