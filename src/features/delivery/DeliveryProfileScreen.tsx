import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ActionButton } from '@/components/buttons/ActionButton';
import { AppIcon } from '@/components/common/AppIcon';
import { ProfileAvatarBadge } from '@/components/common/ProfileAvatarBadge';
import { StatusBadge } from '@/components/common/StatusBadge';
import { EditProfileSheet } from '@/components/modals/EditProfileSheet';
import { stitchImages } from '@/constants/stitchImages';
import { useSessionStore } from '@/store/sessionStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import { RefreshableScrollView } from '@/components/common/RefreshableScrollView';
import { useWorkspaceRefresh } from '@/hooks/useWorkspaceRefresh';

export function DeliveryProfileScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const session = useSessionStore((state) => state.session);
  const signOut = useSessionStore((state) => state.signOut);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);

  const partnerName = session?.fullName ?? 'Delivery Partner';
  const partnerSubtitle = `${session?.flatLabel ?? 'Partner ID • Pending'} • ${session?.buildingName ?? 'Indiranagar Zone'}`;

  const { refreshing, onRefresh, isLoading } = useWorkspaceRefresh();


  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 10) }]}>
        <Text style={[typography.titleLg, styles.title]}>Partner Profile</Text>
        <StatusBadge label="KYC Verified" tone="soft" pill />
      </View>

      <RefreshableScrollView refreshing={refreshing} onRefresh={onRefresh} isLoading={isLoading}
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.profileCard}>
          <ProfileAvatarBadge
            uri={session?.avatarUrl}
            fallbackSource={stitchImages.deliveryPartnerVikram}
            name={partnerName}
            size={48}
          />
          <View style={styles.profileInfo}>
            <Text style={[typography.titleLg, styles.title]} numberOfLines={1}>
              {partnerName}
            </Text>
            <Text style={[typography.bodySm, styles.subtitle]} numberOfLines={1}>
              {partnerSubtitle}
            </Text>
            <Text style={[typography.bodySm, styles.subtitle]} numberOfLines={1}>
              {session?.phone ?? ''}
              {session?.vehicleNumber ? ` • ${session.vehicleNumber}` : ''}
            </Text>
          </View>
          <View style={styles.profileActions}>
            <StatusBadge label="4.9 ★" tone="soft" />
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
            onPress={() => router.push('/(delivery)/earnings')}
            style={styles.menuRow}
          >
            <Text style={[typography.labelLg, styles.title]}>Partner Earnings &amp; Payouts</Text>
            <AppIcon name="arrow_forward" size={18} color={palette.onSurfaceVariant} />
          </Pressable>
          <Pressable
            onPress={() => router.push('/(delivery)/requests')}
            style={styles.menuRowDivider}
          >
            <Text style={[typography.labelLg, styles.title]}>Delivery Requests</Text>
            <AppIcon name="arrow_forward" size={18} color={palette.onSurfaceVariant} />
          </Pressable>
        </View>

        <ActionButton
          label="Sign Out"
          variant="danger"
          icon="logout"
          onPress={() => {
            signOut();
            router.replace('/(auth)/role-portal');
          }}
        />
      </RefreshableScrollView>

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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    color: palette.onSurface,
  },
  subtitle: {
    color: palette.onSurfaceVariant,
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
});
