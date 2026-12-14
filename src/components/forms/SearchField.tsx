import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { AppIcon } from '@/components/common/AppIcon';
import { palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';

interface SearchFieldProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
  onFilterPress?: () => void;
  showFilterButton?: boolean;
  onSubmitEditing?: () => void;
}

export function SearchField({
  value,
  onChangeText,
  placeholder,
  onFilterPress,
  showFilterButton = false,
  onSubmitEditing,
}: SearchFieldProps) {
  const [isFocused, setIsFocused] = useState(false);

  return (
    <View style={[styles.searchContainer, isFocused && styles.searchContainerFocused]}>
      <AppIcon
        name="search"
        size={20}
        color={isFocused ? palette.primary : palette.onSurfaceVariant}
      />
      <TextInput
        value={value}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmitEditing}
        placeholder={placeholder}
        placeholderTextColor={palette.onSurfaceVariant}
        returnKeyType="search"
        style={[typography.bodyMd, styles.searchInput]}
      />
      {value.length > 0 ? (
        <Pressable
          onPress={() => onChangeText('')}
          accessibilityLabel="Clear search"
          style={styles.accessoryButton}
        >
          <AppIcon name="close" size={18} color={palette.onSurfaceVariant} />
        </Pressable>
      ) : null}
      {showFilterButton ? (
        <Pressable
          onPress={onFilterPress}
          accessibilityLabel="Filter search"
          style={styles.accessoryButton}
        >
          <AppIcon name="tune" size={20} color={palette.primary} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
    backgroundColor: palette.background,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.lg,
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: 8,
  },
  searchContainerFocused: {
    borderColor: palette.primary,
    backgroundColor: palette.surface,
  },
  searchInput: {
    flex: 1,
    minWidth: 0,
    color: palette.onSurface,
    paddingVertical: 0,
    backgroundColor: 'transparent',
    outlineWidth: 0,
  },
  accessoryButton: {
    padding: 4,
    borderRadius: radii.md,
  },
});
