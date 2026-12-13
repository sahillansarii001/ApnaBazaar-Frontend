import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { ActionButton } from '@/components/buttons/ActionButton';
import { AppIcon } from '@/components/common/AppIcon';
import { palette, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';

export default function NotFoundScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <AppIcon name="storefront" size={40} color={palette.primary} />
      <Text style={[typography.headlineMd, styles.title]}>Screen not found</Text>
      <Text style={[typography.bodyMd, styles.subtitle]}>
        This route does not exist in Apna बाजार.
      </Text>
      <ActionButton
        label="Go to Role Portal"
        onPress={() => router.replace('/(auth)/role-portal')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.gutterXl,
    gap: spacing.gutterMd,
  },
  title: {
    color: palette.onSurface,
  },
  subtitle: {
    color: palette.onSurfaceVariant,
    textAlign: 'center',
  },
});
