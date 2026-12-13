import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { z } from 'zod';
import { ActionButton } from '@/components/buttons/ActionButton';
import { BottomSheetModal } from '@/components/modals/BottomSheetModal';
import { palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { BuildingAnnouncement } from '@/types/domain';

export const ANNOUNCEMENT_CATEGORIES = [
  'Delivery Schedule',
  'Maintenance',
  'Apna बाजार Update',
] as const;

export const announcementFormSchema = z.object({
  category: z.enum(ANNOUNCEMENT_CATEGORIES),
  title: z.string().trim().min(3, 'Enter an announcement title'),
  body: z.string().trim().min(5, 'Enter details for residents'),
});

export type AnnouncementFormValues = z.infer<typeof announcementFormSchema>;

interface AnnouncementFormSheetProps {
  visible: boolean;
  editingAnnouncement: BuildingAnnouncement | null;
  onSaveAnnouncement: (values: AnnouncementFormValues) => void;
  onClose: () => void;
}

export function AnnouncementFormSheet({
  visible,
  editingAnnouncement,
  onSaveAnnouncement,
  onClose,
}: AnnouncementFormSheetProps) {
  const {
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<AnnouncementFormValues>({
    resolver: zodResolver(announcementFormSchema),
    defaultValues: {
      category: 'Delivery Schedule',
      title: '',
      body: '',
    },
  });

  useEffect(() => {
    if (!visible) return;
    if (editingAnnouncement) {
      reset({
        category: editingAnnouncement.category,
        title: editingAnnouncement.title,
        body: editingAnnouncement.body,
      });
    } else {
      reset({
        category: 'Delivery Schedule',
        title: '',
        body: '',
      });
    }
  }, [editingAnnouncement, reset, visible]);

  const activeCategory = useWatch({ control, name: 'category' });

  return (
    <BottomSheetModal
      visible={visible}
      title={editingAnnouncement ? 'Edit Announcement' : 'New Building Announcement'}
      onClose={onClose}
    >
      {!editingAnnouncement ? (
        <View style={styles.categoryRow}>
          {ANNOUNCEMENT_CATEGORIES.map((categoryOption) => {
            const isSelected = activeCategory === categoryOption;
            return (
              <Pressable
                key={categoryOption}
                onPress={() => setValue('category', categoryOption)}
                style={[styles.categoryChip, isSelected && styles.categoryChipActive]}
              >
                <Text
                  style={[
                    typography.labelSm,
                    { color: isSelected ? palette.onPrimary : palette.onSurface },
                  ]}
                >
                  {categoryOption}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}

      <View style={styles.fieldGroup}>
        <Text style={[typography.labelMd, styles.titleText]}>Title</Text>
        <Controller
          control={control}
          name="title"
          render={({ field: { onChange, value } }) => (
            <TextInput
              value={value}
              onChangeText={onChange}
              placeholder="Evening Slot Extended"
              placeholderTextColor={palette.onSurfaceVariant}
              style={[typography.bodyMd, styles.textInput]}
            />
          )}
        />
        {errors.title ? (
          <Text style={[typography.bodySm, styles.errorText]}>{errors.title.message}</Text>
        ) : null}
      </View>

      <View style={styles.fieldGroup}>
        <Text style={[typography.labelMd, styles.titleText]}>Message</Text>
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
              style={[typography.bodyMd, styles.textAreaInput]}
            />
          )}
        />
        {errors.body ? (
          <Text style={[typography.bodySm, styles.errorText]}>{errors.body.message}</Text>
        ) : null}
      </View>

      <ActionButton
        label={editingAnnouncement ? 'Save Notice' : 'Publish Announcement'}
        onPress={handleSubmit(onSaveAnnouncement)}
      />
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  titleText: {
    color: palette.onSurface,
  },
  errorText: {
    color: palette.error,
  },
  categoryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.gutterXs,
  },
  categoryChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: radii.full,
    backgroundColor: palette.background,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
  },
  categoryChipActive: {
    backgroundColor: palette.primary,
    borderColor: palette.primary,
  },
  fieldGroup: {
    gap: spacing.gutterXs,
  },
  textInput: {
    backgroundColor: palette.background,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.md,
    paddingHorizontal: spacing.gutterMd,
    height: 44,
    color: palette.onSurface,
  },
  textAreaInput: {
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
