import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ActionButton } from '@/components/buttons/ActionButton';
import { AppIcon } from '@/components/common/AppIcon';
import { ProfileAvatarBadge } from '@/components/common/ProfileAvatarBadge';
import { StatusBadge } from '@/components/common/StatusBadge';
import { BottomSheetModal } from '@/components/modals/BottomSheetModal';
import { EditProfileSheet } from '@/components/modals/EditProfileSheet';
import { stitchImages } from '@/constants/stitchImages';
import { useBuildingAdminStore } from '@/store/buildingAdminStore';
import { useSessionStore } from '@/store/sessionStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import { RefreshableScrollView } from '@/components/common/RefreshableScrollView';
import { useWorkspaceRefresh } from '@/hooks/useWorkspaceRefresh';

export function BuildingProfileScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const session = useSessionStore((state) => state.session);
  const signOut = useSessionStore((state) => state.signOut);
  const buildingName = useBuildingAdminStore((state) => state.buildingName);
  const societyFullName = useBuildingAdminStore((state) => state.societyFullName);
  const address = useBuildingAdminStore((state) => state.address);
  const imageUrl = useBuildingAdminStore((state) => state.imageUrl);
  const adminName = useBuildingAdminStore((state) => state.adminName);
  const adminPhone = useBuildingAdminStore((state) => state.adminPhone);
  const approvalStatus = useBuildingAdminStore((state) => state.approvalStatus);
  const floors = useBuildingAdminStore((state) => state.floors);
  const declaredFloorsCount = useBuildingAdminStore((state) => state.declaredFloorsCount);
  const totalFlatsCount = useBuildingAdminStore((state) => state.totalFlatsCount);
  const verifiedResidentsCount = useBuildingAdminStore((state) => state.verifiedResidentsCount);
  const updateBuildingProfile = useBuildingAdminStore((state) => state.updateBuildingProfile);
  const hydrateBuildingWorkspace = useBuildingAdminStore((state) => state.hydrateBuildingWorkspace);

  const approvalBadge =
    approvalStatus === 'APPROVED'
      ? { label: 'Verified', tone: 'primary' as const }
      : approvalStatus === 'REJECTED' || approvalStatus === 'SUSPENDED'
        ? {
            label: approvalStatus === 'SUSPENDED' ? 'Suspended' : 'Rejected',
            tone: 'error' as const,
          }
        : { label: 'Pending Approval', tone: 'soft' as const };
  const displayedFloorsCount = floors.length > 0 ? floors.length : declaredFloorsCount;

  const [editOpen, setEditOpen] = useState(false);
  const [personalEditOpen, setPersonalEditOpen] = useState(false);
  const [nameInput, setNameInput] = useState(buildingName);
  const [addressInput, setAddressInput] = useState(address);
  const [infoModal, setInfoModal] = useState<string | null>(null);

  const handleSaveProfile = () => {
    if (nameInput.trim() && addressInput.trim()) {
      updateBuildingProfile(nameInput, addressInput);
      setEditOpen(false);
    }
  };

  const { refreshing, onRefresh, isLoading } = useWorkspaceRefresh();


  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 10) }]}>
        <View>
          <Text style={[typography.titleLg, styles.title]}>Building Profile</Text>
          <Text style={[typography.bodySm, styles.subtitle]}>{societyFullName || buildingName}</Text>
        </View>
        <StatusBadge label={approvalBadge.label} tone={approvalBadge.tone} pill />
      </View>

      <RefreshableScrollView refreshing={refreshing} onRefresh={onRefresh} isLoading={isLoading}
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroCard}>
          <Image
            source={imageUrl ? { uri: imageUrl } : stitchImages.greenHeightsBuilding}
            style={styles.heroImg}
            contentFit="cover"
          />
          <View style={styles.heroBody}>
            <View style={styles.heroText}>
              <Text style={[typography.titleLg, styles.title]}>{buildingName || 'Building'}</Text>
              <Text style={[typography.bodySm, styles.subtitle]}>{address}</Text>
            </View>
            <ActionButton
              label="Edit"
              variant="neutral"
              compact
              onPress={() => {
                setNameInput(buildingName);
                setAddressInput(address);
                setEditOpen(true);
              }}
            />
          </View>
        </View>

        <View style={styles.metricsRow}>
          <View style={styles.metricTile}>
            <Text style={[typography.headlineMd, typography.tabular, styles.title]}>
              {displayedFloorsCount}
            </Text>
            <Text style={[typography.bodySm, styles.subtitle]}>Floors</Text>
          </View>
          <View style={styles.metricTile}>
            <Text style={[typography.headlineMd, typography.tabular, styles.title]}>
              {totalFlatsCount}
            </Text>
            <Text style={[typography.bodySm, styles.subtitle]}>Flats</Text>
          </View>
          <View style={styles.metricTile}>
            <Text style={[typography.headlineMd, typography.tabular, styles.primaryText]}>
              {verifiedResidentsCount}
            </Text>
            <Text style={[typography.bodySm, styles.subtitle]}>Residents</Text>
          </View>
        </View>

        <View style={styles.settingsCard}>
          <View style={styles.adminRow}>
            <ProfileAvatarBadge
              uri={session?.avatarUrl}
              name={session?.fullName || adminName || 'Admin'}
              size={44}
            />
            <View style={styles.adminMeta}>
              <Text style={[typography.labelLg, styles.title]} numberOfLines={1}>
                {session?.fullName || adminName || 'Admin'}
              </Text>
              <Text style={[typography.bodySm, styles.subtitle]} numberOfLines={1}>
                {session?.designation ? `${session.designation} • ` : 'Building Admin • '}
                {session?.phone || adminPhone}
              </Text>
              {session?.email ? (
                <Text style={[typography.bodySm, styles.subtitle]} numberOfLines={1}>
                  {session.email}
                </Text>
              ) : null}
            </View>
            <View style={styles.adminActions}>
              <StatusBadge label="Primary" tone="soft" pill />
              <ActionButton
                label="Edit Profile"
                variant="neutral"
                compact
                onPress={() => setPersonalEditOpen(true)}
              />
            </View>
          </View>

          <Pressable
            onPress={() =>
              setInfoModal('Delivery arrival alerts and flat request notifications are enabled.')
            }
            style={styles.settingRow}
          >
            <Text style={[typography.labelLg, styles.title]}>
              Notification Preferences
            </Text>
            <Text style={[typography.bodySm, styles.subtitle]}>→</Text>
          </Pressable>

          <Pressable
            onPress={() =>
              setInfoModal('Resident flat-level details remain masked for delivery privacy.')
            }
            style={styles.settingRow}
          >
            <Text style={[typography.labelLg, styles.title]}>Security Settings</Text>
            <Text style={[typography.bodySm, styles.subtitle]}>→</Text>
          </Pressable>
        </View>

        <ActionButton
          label="Log Out"
          variant="danger"
          icon="logout"
          onPress={() => {
            signOut();
            router.replace('/(auth)/role-portal');
          }}
        />
      </RefreshableScrollView>

      <BottomSheetModal
        visible={editOpen}
        title="Edit Building Profile"
        subtitle="Update society display details for deliveries"
        onClose={() => setEditOpen(false)}
      >
        <View style={styles.fieldGroup}>
          <Text style={[typography.labelMd, styles.title]}>Building Name</Text>
          <TextInput
            value={nameInput}
            onChangeText={setNameInput}
            placeholder="Building name"
            placeholderTextColor={palette.onSurfaceVariant}
            style={[typography.bodyMd, styles.input]}
          />
        </View>
        <View style={styles.fieldGroup}>
          <Text style={[typography.labelMd, styles.title]}>Address</Text>
          <TextInput
            value={addressInput}
            onChangeText={setAddressInput}
            placeholder="Address"
            placeholderTextColor={palette.onSurfaceVariant}
            style={[typography.bodyMd, styles.input]}
          />
        </View>
        <ActionButton label="Save Profile" onPress={handleSaveProfile} />
      </BottomSheetModal>

      <BottomSheetModal
        visible={Boolean(infoModal)}
        title="Building Settings"
        onClose={() => setInfoModal(null)}
      >
        <View style={styles.infoNoticeCard}>
          <View style={styles.infoIconBox}>
            <AppIcon name="info" size={20} color={palette.primary} />
          </View>
          <Text style={[typography.bodyMd, styles.infoNoticeText]}>{infoModal}</Text>
        </View>
        <ActionButton label="Done" variant="neutral" onPress={() => setInfoModal(null)} />
      </BottomSheetModal>

      <EditProfileSheet
        visible={personalEditOpen}
        onClose={() => setPersonalEditOpen(false)}
        onSaved={(updatedSession) => {
          void hydrateBuildingWorkspace(updatedSession.token);
        }}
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
    gap: spacing.gutterSm,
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
  heroCard: {
    backgroundColor: palette.surface,
    borderRadius: radii.xl,
    overflow: 'hidden',
    ...cardElevation,
  },
  heroImg: {
    width: '100%',
    height: 176,
  },
  heroBody: {
    padding: spacing.gutterMd,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  heroText: {
    flex: 1,
    gap: 2,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: spacing.gutterSm,
  },
  metricTile: {
    flex: 1,
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    alignItems: 'center',
    justifyContent: 'center',
    ...cardElevation,
  },
  settingsCard: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    ...cardElevation,
  },
  adminRow: {
    padding: spacing.gutterMd,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  adminMeta: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  adminActions: {
    alignItems: 'flex-end',
    gap: spacing.gutterXs,
  },
  settingRow: {
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: palette.outlineVariant,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  fieldGroup: {
    gap: spacing.gutterXs,
  },
  infoNoticeCard: {
    backgroundColor: palette.surfaceContainerLow,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.gutterSm,
  },
  infoIconBox: {
    width: 36,
    height: 36,
    borderRadius: radii.md,
    backgroundColor: palette.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoNoticeText: {
    flex: 1,
    color: palette.onSurface,
  },
  input: {
    backgroundColor: palette.background,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.md,
    paddingHorizontal: spacing.gutterMd,
    height: 44,
    color: palette.onSurface,
  },
});
