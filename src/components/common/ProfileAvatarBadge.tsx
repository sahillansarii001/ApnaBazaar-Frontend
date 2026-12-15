import { Image, type ImageSource } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';
import { palette, radii } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import { formatInitials } from '@/utils/formatters';

interface ProfileAvatarBadgeProps {
  uri?: string | null;
  fallbackSource?: ImageSource;
  name: string;
  size?: number;
}

/**
 * Shared circular avatar component rendering an uploaded profile photo,
 * optional static fallback artwork, or user initials badge.
 */
export function ProfileAvatarBadge({
  uri,
  fallbackSource,
  name,
  size = 48,
}: ProfileAvatarBadgeProps) {
  const imageSource = uri ? { uri } : fallbackSource;
  const dimensionStyle = {
    width: size,
    height: size,
    borderRadius: radii.full,
  };

  if (imageSource) {
    return (
      <Image
        source={imageSource}
        style={[dimensionStyle, styles.avatarBorder]}
        contentFit="cover"
      />
    );
  }

  return (
    <View style={[dimensionStyle, styles.initialsCircle]}>
      <Text
        style={[
          size >= 60 ? typography.titleLg : typography.titleMd,
          styles.initialsText,
        ]}
      >
        {formatInitials(name)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  avatarBorder: {
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    backgroundColor: palette.surfaceContainerLow,
  },
  initialsCircle: {
    backgroundColor: palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initialsText: {
    color: palette.onPrimary,
  },
});
