import { Image } from 'expo-image';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AppIcon } from '@/components/common/AppIcon';
import { StatusBadge } from '@/components/common/StatusBadge';
import { palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import { pickOptionalPhoto, type SelectedShopImage } from '@/utils/shopImagePicker';

interface OptionalImageFieldProps {
  title: string;
  subtitle: string;
  uploadLabel: string;
  icon: string;
  aspect?: [number, number];
  defaultFileName?: string;
  permissionMessage?: string;
  value: SelectedShopImage | null;
  onChange: (nextImage: SelectedShopImage | null) => void;
}

export function OptionalImageField({
  title,
  subtitle,
  uploadLabel,
  icon,
  aspect = [16, 10],
  defaultFileName = 'photo.jpg',
  permissionMessage,
  value,
  onChange,
}: OptionalImageFieldProps) {
  const [imageError, setImageError] = useState<string | null>(null);

  const handleSelectPhoto = async () => {
    setImageError(null);
    try {
      const chosen = await pickOptionalPhoto({
        aspect,
        defaultFileName,
        permissionMessage,
      });
      if (chosen) {
        onChange(chosen);
      }
    } catch (error) {
      setImageError(
        error instanceof Error ? error.message : 'Unable to select photo.'
      );
    }
  };

  return (
    <View style={styles.imageSection}>
      <View style={styles.imageHeaderRow}>
        <View style={styles.imageHeaderText}>
          <Text style={[typography.labelMd, styles.headingTitle]}>{title}</Text>
          <Text style={[typography.bodySm, styles.mutedText]}>{subtitle}</Text>
        </View>
        <StatusBadge label="Optional" tone="soft" />
      </View>

      {value ? (
        <View style={styles.imagePreviewCard}>
          <Image
            source={{ uri: value.previewUri }}
            style={styles.previewImage}
            contentFit="cover"
          />
          <View style={styles.imageMetaRow}>
            <Text style={[typography.bodySm, styles.mutedText]} numberOfLines={1}>
              {value.fileName}
            </Text>
            <View style={styles.imageActions}>
              <Pressable
                onPress={() => {
                  void handleSelectPhoto();
                }}
                style={styles.smallActionPill}
              >
                <Text style={[typography.labelSm, styles.primaryText]}>Change</Text>
              </Pressable>
              <Pressable
                onPress={() => onChange(null)}
                style={[styles.smallActionPill, styles.removeActionPill]}
              >
                <Text style={[typography.labelSm, styles.errorText]}>Remove</Text>
              </Pressable>
            </View>
          </View>
        </View>
      ) : (
        <Pressable
          onPress={() => {
            void handleSelectPhoto();
          }}
          accessibilityRole="button"
          accessibilityLabel={uploadLabel}
          style={({ pressed }) => [
            styles.imageDropzone,
            pressed && styles.imageDropzonePressed,
          ]}
        >
          <AppIcon name={icon} size={22} color={palette.primary} />
          <Text style={[typography.labelMd, styles.primaryText]}>{uploadLabel}</Text>
          <Text style={[typography.bodySm, styles.mutedText]}>
            JPG, PNG, or WebP from gallery
          </Text>
        </Pressable>
      )}

      {imageError ? (
        <Text style={[typography.bodySm, styles.errorText]}>{imageError}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  imageSection: {
    gap: spacing.gutterSm,
  },
  imageHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  imageHeaderText: {
    flex: 1,
    minWidth: 0,
  },
  headingTitle: {
    color: palette.onSurface,
  },
  mutedText: {
    color: palette.onSurfaceVariant,
  },
  primaryText: {
    color: palette.primary,
  },
  imageDropzone: {
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: palette.primary,
    borderRadius: radii.lg,
    backgroundColor: palette.background,
    paddingVertical: spacing.gutterLg,
    paddingHorizontal: spacing.gutterMd,
    alignItems: 'center',
    gap: 4,
  },
  imageDropzonePressed: {
    backgroundColor: palette.primarySoft,
  },
  imagePreviewCard: {
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.lg,
    backgroundColor: palette.background,
    overflow: 'hidden',
  },
  previewImage: {
    width: '100%',
    height: 148,
  },
  imageMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.gutterSm + 2,
    gap: spacing.gutterSm,
  },
  imageActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  smallActionPill: {
    paddingHorizontal: spacing.gutterSm,
    paddingVertical: 4,
    borderRadius: radii.full,
    backgroundColor: palette.primarySoft,
  },
  removeActionPill: {
    backgroundColor: palette.errorContainer,
  },
  errorText: {
    color: palette.error,
  },
});
