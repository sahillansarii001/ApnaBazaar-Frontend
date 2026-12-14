import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppIcon } from '@/components/common/AppIcon';
import { StatusBadge } from '@/components/common/StatusBadge';
import { useSessionStore } from '@/store/sessionStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import { formatInitials } from '@/utils/formatters';

export function CustomerProfileScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const session = useSessionStore((state) => state.session);
  const selectedAddress = useSessionStore((state) => state.selectedAddress);
  const signOut = useSessionStore((state) => state.signOut);

  const fullName = session?.fullName ?? 'Guest Shopper';
  const isSignedIn = Boolean(session);

  const handleLogout = () => {
    signOut();
    router.replace('/(customer)');
  };

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 10) }]}>
        <Text style={[typography.headlineMd, styles.title]}>Profile</Text>
        <Text style={[typography.bodySm, styles.subtitle]}>
          Account &amp; residency details
        </Text>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={[typography.titleMd, styles.onPrimaryText]}>
              {formatInitials(fullName)}
            </Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={[typography.titleLg, styles.title]}>{fullName}</Text>
            <Text style={[typography.bodySm, styles.subtitle]}>
              {session?.phone ?? 'Sign in to place orders & track deliveries'}
            </Text>
          </View>
          <StatusBadge
            label={isSignedIn ? 'Resident' : 'Guest'}
            tone={isSignedIn ? 'primary' : 'neutral'}
            pill
          />
        </View>

        <View style={styles.menuCard}>
          <View style={styles.menuRow}>
            <View style={styles.menuLeft}>
              <AppIcon name="location_on" size={20} color={palette.primary} />
              <View>
                <Text style={[typography.labelLg, styles.title]}>
                  {selectedAddress.buildingName}
                </Text>
                <Text style={[typography.bodySm, styles.subtitle]}>
                  {selectedAddress.flatDetail}
                </Text>
              </View>
            </View>
            <StatusBadge
              label={isSignedIn ? 'Verified' : 'Default'}
              tone={isSignedIn ? 'soft' : 'neutral'}
            />
          </View>

          <Pressable
            onPress={() => router.push('/(customer)/orders')}
            style={styles.menuRowDivider}
          >
            <View style={styles.menuLeft}>
              <AppIcon name="receipt_long" size={20} color={palette.primary} />
              <Text style={[typography.labelLg, styles.title]}>Order History</Text>
            </View>
            <AppIcon name="arrow_forward" size={18} color={palette.onSurfaceVariant} />
          </Pressable>

          <Pressable
            onPress={() => router.push('/(customer)/cart')}
            style={styles.menuRowDivider}
          >
            <View style={styles.menuLeft}>
              <AppIcon name="shopping_bag" size={20} color={palette.primary} />
              <Text style={[typography.labelLg, styles.title]}>Multi-Shop Cart</Text>
            </View>
            <AppIcon name="arrow_forward" size={18} color={palette.onSurfaceVariant} />
          </Pressable>

          {isSignedIn ? (
            <Pressable onPress={handleLogout} style={styles.menuRowDivider}>
              <View style={styles.menuLeft}>
                <AppIcon name="logout" size={20} color={palette.error} />
                <Text style={[typography.labelLg, styles.errorText]}>Sign Out</Text>
              </View>
              <AppIcon name="arrow_forward" size={18} color={palette.error} />
            </Pressable>
          ) : (
            <Pressable
              onPress={() => router.push('/(auth)/role-portal')}
              style={styles.menuRowDivider}
            >
              <View style={styles.menuLeft}>
                <AppIcon name="login" size={20} color={palette.primary} />
                <Text style={[typography.labelLg, styles.primaryText]}>
                  Sign In to Apna बाजार
                </Text>
              </View>
              <AppIcon name="arrow_forward" size={18} color={palette.primary} />
            </Pressable>
          )}
        </View>
      </ScrollView>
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
  },
  title: {
    color: palette.onSurface,
  },
  subtitle: {
    color: palette.onSurfaceVariant,
  },
  onPrimaryText: {
    color: palette.onPrimary,
  },
  errorText: {
    color: palette.error,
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
  avatar: {
    width: 48,
    height: 48,
    borderRadius: radii.full,
    backgroundColor: palette.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileInfo: {
    flex: 1,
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
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterMd,
  },
});
