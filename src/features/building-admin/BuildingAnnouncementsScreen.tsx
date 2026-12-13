import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { z } from 'zod';
import { ActionButton } from '@/components/ActionButton';
import { BottomSheetModal } from '@/components/BottomSheetModal';
import { StatusBadge } from '@/components/StatusBadge';
import { useBuildingAdminStore } from '@/store/buildingAdminStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { BuildingAnnouncement } from '@/types/domain';

const announcementSchema = z.object({
  category: z.enum(['Delivery Schedule', 'Maintenance', 'Apna बाजार Update']),
  title: z.string().trim().min(3, 'Enter an announcement title'),
  body: z.string().trim().min(5, 'Enter details for residents'),
});

type AnnouncementValues = z.infer<typeof announcementSchema>;

export function BuildingAnnouncementsScreen() {
  const insets = useSafeAreaInsets();
  const announcements = useBuildingAdminStore((state) => state.announcements);
  const createAnnouncement = useBuildingAdminStore((state) => state.createAnnouncement);
  const updateAnnouncement = useBuildingAdminStore((state) => state.updateAnnouncement);
  const deleteAnnouncement = useBuildingAdminStore((state) => state.deleteAnnouncement);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingNotice, setEditingNotice] = useState<BuildingAnnouncement | null>(null);

  const {
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<AnnouncementValues>({
    resolver: zodResolver(announcementSchema),
    defaultValues: {
      category: 'Delivery Schedule',
      title: '',
      body: '',
    },
  });

  const activeCategory = useWatch({ control, name: 'category' });

  const openCreate = () => {
    setEditingNotice(null);
    reset({
      category: 'Delivery Schedule',
      title: '',
      body: '',
    });
    setModalOpen(true);
  };

  const openEdit = (item: BuildingAnnouncement) => {
    setEditingNotice(item);
    reset({
      category: item.category,
      title: item.title,
      body: item.body,
    });
    setModalOpen(true);
  };

  const onSave = (values: AnnouncementValues) => {
    if (editingNotice) {
      updateAnnouncement(editingNotice.id, values.title, values.body);
    } else {
      createAnnouncement(values.category, values.title, values.body);
    }
    setModalOpen(false);
  };

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 10) }]}>
        <View>
          <Text style={[typography.titleLg, styles.title]}>Announcements</Text>
          <Text style={[typography.bodySm, styles.subtitle]}>
            Green Heights Society • All Residents
          </Text>
        </View>
        <ActionButton label="+ Create" compact onPress={openCreate} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {announcements.map((item) => {
          const badgeTone =
            item.category === 'Delivery Schedule'
              ? 'primary'
              : item.category === 'Maintenance'
                ? 'accent'
                : 'soft';

          return (
            <View key={item.id} style={styles.card}>
              <View style={styles.topRow}>
                <StatusBadge label={item.category} tone={badgeTone} pill />
                <Text style={[typography.bodySm, styles.subtitle]}>{item.timestampLabel}</Text>
              </View>
              <Text style={[typography.titleMd, styles.title]}>{item.title}</Text>
              <Text style={[typography.bodyMd, styles.subtitle]}>{item.body}</Text>
              <View style={styles.footerRow}>
                <Text style={[typography.bodySm, styles.subtitle]}>
                  Sent to {item.recipientCount} residents
                </Text>
                <View style={styles.footerActions}>
                  <Pressable onPress={() => openEdit(item)}>
                    <Text style={[typography.labelMd, styles.primaryText]}>Edit</Text>
                  </Pressable>
                  <Pressable onPress={() => deleteAnnouncement(item.id)}>
                    <Text style={[typography.labelMd, styles.errorText]}>Delete</Text>
                  </Pressable>
                </View>
              </View>
            </View>
          );
        })}
      </ScrollView>

      <BottomSheetModal
        visible={modalOpen}
        title={editingNotice ? 'Edit Announcement' : 'New Building Announcement'}
        onClose={() => setModalOpen(false)}
      >
        {!editingNotice ? (
          <View style={styles.catRow}>
            {(['Delivery Schedule', 'Maintenance', 'Apna बाजार Update'] as const).map(
              (cat) => {
                const selected = activeCategory === cat;
                return (
                  <Pressable
                    key={cat}
                    onPress={() => setValue('category', cat)}
                    style={[styles.catChip, selected && styles.catChipActive]}
                  >
                    <Text
                      style={[
                        typography.labelSm,
                        { color: selected ? palette.onPrimary : palette.onSurface },
                      ]}
                    >
                      {cat}
                    </Text>
                  </Pressable>
                );
              }
            )}
          </View>
        ) : null}

        <View style={styles.fieldGroup}>
          <Text style={[typography.labelMd, styles.title]}>Title</Text>
          <Controller
            control={control}
            name="title"
            render={({ field: { onChange, value } }) => (
              <TextInput
                value={value}
                onChangeText={onChange}
                placeholder="Evening Slot Extended"
                placeholderTextColor={palette.onSurfaceVariant}
                style={[typography.bodyMd, styles.input]}
              />
            )}
          />
          {errors.title ? (
            <Text style={[typography.bodySm, styles.errorText]}>{errors.title.message}</Text>
          ) : null}
        </View>

        <View style={styles.fieldGroup}>
          <Text style={[typography.labelMd, styles.title]}>Message</Text>
          <Controller
            control={control}
            name="body"
            render={({ field: { onChange, value } }) => (
              <TextInput
                value={value}
                onChangeText={onChange}
                multiline
                numberOfLines={3}
                placeholder="Write a clear message for residents..."
                placeholderTextColor={palette.onSurfaceVariant}
                style={[typography.bodyMd, styles.textArea]}
              />
            )}
          />
          {errors.body ? (
            <Text style={[typography.bodySm, styles.errorText]}>{errors.body.message}</Text>
          ) : null}
        </View>

        <ActionButton
          label={editingNotice ? 'Save Notice' : 'Publish Announcement'}
          onPress={handleSubmit(onSave)}
        />
      </BottomSheetModal>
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
  errorText: {
    color: palette.error,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.pageMargin,
    gap: spacing.gutterMd,
    paddingBottom: spacing.gutterXl,
  },
  card: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    gap: spacing.gutterSm,
    ...cardElevation,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: spacing.gutterSm,
    borderTopWidth: 1,
    borderTopColor: palette.outlineVariant,
  },
  footerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterLg,
  },
  catRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.gutterXs,
  },
  catChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radii.full,
    backgroundColor: palette.background,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
  },
  catChipActive: {
    backgroundColor: palette.primary,
    borderColor: palette.primary,
  },
  fieldGroup: {
    gap: spacing.gutterXs,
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
  textArea: {
    backgroundColor: palette.background,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.md,
    padding: spacing.gutterMd,
    minHeight: 84,
    textAlignVertical: 'top',
    color: palette.onSurface,
  },
});
