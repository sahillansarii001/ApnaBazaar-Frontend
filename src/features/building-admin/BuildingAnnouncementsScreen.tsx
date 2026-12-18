import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ActionButton } from '@/components/buttons/ActionButton';
import { AnnouncementCard } from '@/features/building-admin/components/AnnouncementCard';
import {
  AnnouncementFormSheet,
  type AnnouncementFormValues,
} from '@/features/building-admin/components/AnnouncementFormSheet';
import { useBuildingAdminStore } from '@/store/buildingAdminStore';
import { palette, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { BuildingAnnouncement } from '@/types/domain';
import { RefreshableScrollView } from '@/components/common/RefreshableScrollView';
import { useWorkspaceRefresh } from '@/hooks/useWorkspaceRefresh';

export function BuildingAnnouncementsScreen() {
  const insets = useSafeAreaInsets();
  const buildingName = useBuildingAdminStore((state) => state.buildingName);
  const societyFullName = useBuildingAdminStore((state) => state.societyFullName);
  const announcements = useBuildingAdminStore((state) => state.announcements);
  const createAnnouncement = useBuildingAdminStore((state) => state.createAnnouncement);
  const updateAnnouncement = useBuildingAdminStore((state) => state.updateAnnouncement);
  const deleteAnnouncement = useBuildingAdminStore((state) => state.deleteAnnouncement);

  const [isFormSheetOpen, setIsFormSheetOpen] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] =
    useState<BuildingAnnouncement | null>(null);

  const handleOpenCreateModal = () => {
    setEditingAnnouncement(null);
    setIsFormSheetOpen(true);
  };

  const handleOpenEditModal = (announcement: BuildingAnnouncement) => {
    setEditingAnnouncement(announcement);
    setIsFormSheetOpen(true);
  };

  const handleSaveAnnouncement = (formValues: AnnouncementFormValues) => {
    if (editingAnnouncement) {
      updateAnnouncement(editingAnnouncement.id, formValues.title, formValues.body);
    } else {
      createAnnouncement(formValues.category, formValues.title, formValues.body);
    }
    setIsFormSheetOpen(false);
  };

  const { refreshing, onRefresh, isLoading } = useWorkspaceRefresh();


  return (
    <View style={styles.screenContainer}>
      <View style={[styles.stickyHeader, { paddingTop: Math.max(insets.top, 10) }]}>
        <View>
          <Text style={[typography.titleLg, styles.titleText]}>Announcements</Text>
          <Text style={[typography.bodySm, styles.subtitleText]}>
            {societyFullName || buildingName || 'My Building'} • All Residents
          </Text>
        </View>
        <ActionButton label="+ Create" compact onPress={handleOpenCreateModal} />
      </View>

      <RefreshableScrollView refreshing={refreshing} onRefresh={onRefresh} isLoading={isLoading}
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {announcements.map((announcement) => (
          <AnnouncementCard
            key={announcement.id}
            announcement={announcement}
            onEdit={handleOpenEditModal}
            onDelete={deleteAnnouncement}
          />
        ))}
      </RefreshableScrollView>

      <AnnouncementFormSheet
        visible={isFormSheetOpen}
        editingAnnouncement={editingAnnouncement}
        onSaveAnnouncement={handleSaveAnnouncement}
        onClose={() => setIsFormSheetOpen(false)}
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
