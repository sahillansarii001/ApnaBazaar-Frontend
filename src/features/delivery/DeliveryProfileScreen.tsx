import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppIcon } from '@/components/common/AppIcon';
import { StatusBadge } from '@/components/common/StatusBadge';
import { stitchImages } from '@/constants/stitchImages';
import { useSessionStore } from '@/store/sessionStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';

export function DeliveryProfileScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const signOut = useSessionStore((state) => state.signOut);

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 10) }]}>
        <Text style={[typography.titleLg, styles.title]}>Partner Profile</Text>
        <StatusBadge label="KYC Verified" tone="soft" pill />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.profileCard}>
          <Image
            source={stitchImages.deliveryPartnerVikram}
            style={styles.avatar}
            contentFit="cover"
          />
          <View style={styles.profileInfo}>
            <Text style={[typography.titleLg, styles.title]}>Vikram Singh</Text>
            <Text style={[typography.bodySm, styles.subtitle]}>
              Partner ID • DEL-409 • Indiranagar Zone
            </Text>
          </View>
          <StatusBadge label="4.9 ★" tone="soft" />
        </View>

        <View style={styles.menuCard}>
          <Pressable
            onPress={() => router.push('/(delivery)/earnings')}
            style={styles.menuRow}
          >
            <Text style={[typography.labelLg, styles.title]}>Partner Earnings &amp; Payouts</Text>
            <AppIcon name="arrow_forward" size={18} color={palette.onSurfaceVariant} />
          </Pressable>
          <Pressable
            onPress={() => router.push('/(delivery)/requests')}
            style={styles.menuRowDivider}
          >
            <Text style={[typography.labelLg, styles.title]}>Delivery Requests</Text>
            <AppIcon name="arrow_forward" size={18} color={palette.onSurfaceVariant} />
          </Pressable>
          <Pressable
            onPress={() => {
              signOut();
              router.replace('/(auth)/role-portal');
            }}
            style={styles.menuRowDivider}
          >
            <Text style={[typography.labelLg, styles.errorText]}>
              Switch App Role / Logout
            </Text>
            <AppIcon name="logout" size={20} color={palette.error} />
          </Pressable>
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    color: palette.onSurface,
  },
  subtitle: {
    color: palette.onSurfaceVariant,
  },
  errorText: {
    color: palette.error,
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
});
