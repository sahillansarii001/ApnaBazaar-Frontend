import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { AppIcon } from '@/components/AppIcon';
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
  return (
    <View style={styles.wrapper}>
      <AppIcon name="search" size={20} color={palette.onSurfaceVariant} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onSubmitEditing}
        placeholder={placeholder}
        placeholderTextColor={palette.onSurfaceVariant}
        returnKeyType="search"
        style={[typography.bodyMd, styles.input]}
      />
      {value.length > 0 ? (
        <Pressable
          onPress={() => onChangeText('')}
          accessibilityLabel="Clear search"
          style={styles.iconBtn}
        >
          <AppIcon name="close" size={18} color={palette.onSurfaceVariant} />
        </Pressable>
      ) : null}
      {showFilterButton ? (
        <Pressable
          onPress={onFilterPress}
          accessibilityLabel="Filter search"
          style={styles.iconBtn}
        >
          <AppIcon name="tune" size={20} color={palette.primary} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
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
  input: {
    flex: 1,
    color: palette.onSurface,
    paddingVertical: 0,
  },
  iconBtn: {
    padding: 4,
    borderRadius: radii.md,
  },
});
