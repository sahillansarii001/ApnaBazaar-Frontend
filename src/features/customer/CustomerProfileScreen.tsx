import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ActionButton } from '@/components/buttons/ActionButton';
import { AppIcon } from '@/components/common/AppIcon';
import { ProfileAvatarBadge } from '@/components/common/ProfileAvatarBadge';
import { StatusBadge } from '@/components/common/StatusBadge';
import { EditProfileSheet } from '@/components/modals/EditProfileSheet';
import { RolePortalScreen } from '@/features/auth/RolePortalScreen';
import { DeliveryAddressSheet } from '@/features/customer/components/DeliveryAddressSheet';
import { useSessionStore } from '@/store/sessionStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import { RefreshableScrollView } from '@/components/common/RefreshableScrollView';
import { useWorkspaceRefresh } from '@/hooks/useWorkspaceRefresh';

export function CustomerProfileScreen() {
  const { refreshing, onRefresh, isLoading } = useWorkspaceRefresh();

  const insets = useSafeAreaInsets();
  const router = useRouter();
  const session = useSessionStore((state) => state.session);
  const selectedAddress = useSessionStore((state) => state.selectedAddress);
  const setDeliveryAddress = useSessionStore((state) => state.setDeliveryAddress);
  const signOut = useSessionStore((state) => state.signOut);
  const [isAddressSheetOpen, setIsAddressSheetOpen] = useState(false);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);

  const fullName = session?.fullName ?? 'Guest Shopper';

  const handleLogout = () => {
    signOut();
    router.replace('/(customer)');
  };

  if (!session) {
    return <RolePortalScreen onBrowseBack={() => router.replace('/(customer)')} />;
  }


  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 10) }]}>
        <Text style={[typography.headlineMd, styles.title]}>Profile</Text>
        <Text style={[typography.bodySm, styles.subtitle]}>
          Account &amp; residency details
        </Text>
      </View>

      <RefreshableScrollView refreshing={refreshing} onRefresh={onRefresh} isLoading={isLoading}
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.profileCard}>
          <ProfileAvatarBadge
            uri={session.avatarUrl}
            name={fullName}
            size={48}
          />
          <View style={styles.profileInfo}>
            <Text style={[typography.titleLg, styles.title]} numberOfLines={1}>
              {fullName}
            </Text>
            <Text style={[typography.bodySm, styles.subtitle]} numberOfLines={1}>
              {session.phone}
            </Text>
            {session.email ? (
              <Text style={[typography.bodySm, styles.subtitle]} numberOfLines={1}>
                {session.email}
              </Text>
            ) : null}
          </View>
          <View style={styles.profileActions}>
            <StatusBadge label="Resident" tone="primary" pill />
            <ActionButton
              label="Edit Profile"
              variant="neutral"
              compact
              onPress={() => setIsEditProfileOpen(true)}
            />
          </View>
        </View>

        <View style={styles.menuCard}>
          <Pressable
            onPress={() => setIsAddressSheetOpen(true)}
            style={styles.menuRow}
            accessibilityRole="button"
            accessibilityLabel="Manage delivery addresses"
          >
            <View style={styles.menuLeft}>
              <AppIcon name="location_on" size={20} color={palette.primary} />
              <View style={styles.addressMeta}>
                <Text style={[typography.labelLg, styles.title]} numberOfLines={1}>
                  {selectedAddress.buildingName}
                </Text>
                <Text style={[typography.bodySm, styles.subtitle]} numberOfLines={1}>
                  {selectedAddress.flatDetail}
                </Text>
              </View>
            </View>
            <StatusBadge
              label={selectedAddress.hasSavedAddress ? 'Change' : 'Add'}
              tone="soft"
            />
          </Pressable>

          <Pressable
            onPress={() => router.push('/(customer)/orders')}
            style={styles.menuRowDivider}
          >
            <View style={styles.menuLeft}>
              <AppIcon name="receipt_long" size={20} color={palette.primary} />
              <Text style={[typography.labelLg, styles.title]}>Order History</Text>
            </View>
            <AppIcon name="arrow_forward" size={18} color={palette.onSurfaceVariant} />
          </Pressable>

          <Pressable
            onPress={() => router.push('/(customer)/cart')}
            style={styles.menuRowDivider}
          >
            <View style={styles.menuLeft}>
              <AppIcon name="shopping_bag" size={20} color={palette.primary} />
              <Text style={[typography.labelLg, styles.title]}>Multi-Shop Cart</Text>
            </View>
            <AppIcon name="arrow_forward" size={18} color={palette.onSurfaceVariant} />
          </Pressable>
        </View>

        <ActionButton
          label="Sign Out"
          variant="danger"
          icon="logout"
          onPress={handleLogout}
        />
      </RefreshableScrollView>

      <DeliveryAddressSheet
        visible={isAddressSheetOpen}
        selectedBuildingName={selectedAddress.buildingName}
        initialMode={selectedAddress.hasSavedAddress ? 'list' : 'add'}
        onSelectAddress={setDeliveryAddress}
        onClose={() => setIsAddressSheetOpen(false)}
      />

      <EditProfileSheet
        visible={isEditProfileOpen}
        onClose={() => setIsEditProfileOpen(false)}
      />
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
  profileActions: {
    alignItems: 'flex-end',
    gap: spacing.gutterXs,
  },
  menuCard: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    ...cardElevation,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.gutterMd,
  },
  menuRowDivider: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.gutterMd,
    borderTopWidth: 1,
    borderTopColor: palette.outlineVariant,
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterMd,
    flex: 1,
    minWidth: 0,
  },
  addressMeta: {
    flex: 1,
    minWidth: 0,
  },
});
