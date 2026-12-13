import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppIcon } from '@/components/AppIcon';
import { BottomSheetModal } from '@/components/BottomSheetModal';
import { StatusBadge } from '@/components/StatusBadge';
import { useSessionStore } from '@/store/sessionStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';

export function SuperAdminMoreScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const signOut = useSessionStore((state) => state.signOut);
  const [moduleSheet, setModuleSheet] = useState<{ title: string; detail: string } | null>(null);

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 10) }]}>
        <View>
          <Text style={[typography.titleLg, styles.title]}>Platform Modules</Text>
          <Text style={[typography.bodySm, styles.subtitle]}>
            Super Admin Controls &amp; Settings
          </Text>
        </View>
        <StatusBadge label="2FA Active" tone="soft" pill />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Marketplace Operations */}
        <View style={styles.section}>
          <Text style={[typography.labelSm, styles.sectionLabel]}>
            MARKETPLACE OPERATIONS
          </Text>
          <View style={styles.grid}>
            <View style={styles.gridRow}>
              <Pressable
                onPress={() => router.push('/(super-admin)/vendor-verification')}
                style={styles.moduleCard}
              >
                <AppIcon name="storefront" size={24} color={palette.primary} />
                <Text style={[typography.titleMd, styles.title]}>Vendors</Text>
                <Text style={[typography.bodySm, styles.subtitle]}>
                  312 active • 5 pending
                </Text>
              </Pressable>

              <Pressable
                onPress={() =>
                  setModuleSheet({
                    title: 'Delivery Partners',
                    detail: '186 verified riders across Indiranagar, Domlur & Koramangala. 112 currently online.',
                  })
                }
                style={styles.moduleCard}
              >
                <AppIcon name="two_wheeler" size={24} color={palette.primary} />
                <Text style={[typography.titleMd, styles.title]}>Delivery Partners</Text>
                <Text style={[typography.bodySm, styles.subtitle]}>
                  186 total • 112 online
                </Text>
              </Pressable>
            </View>

            <View style={styles.gridRow}>
              <Pressable
                onPress={() =>
                  setModuleSheet({
                    title: 'Group Buying Monitor',
                    detail: '48 active campaigns running across 64 partner apartments with 920 active buyers.',
                  })
                }
                style={styles.moduleCard}
              >
                <AppIcon name="groups" size={24} color={palette.primary} />
                <Text style={[typography.titleMd, styles.title]}>Group Buying</Text>
                <Text style={[typography.bodySm, styles.subtitle]}>48 live campaigns</Text>
              </Pressable>

              <Pressable
                onPress={() =>
                  setModuleSheet({
                    title: 'Buildings & Zones',
                    detail: '64 verified residential societies including Green Park Residency and Green Heights.',
                  })
                }
                style={styles.moduleCard}
              >
                <AppIcon name="apartment" size={24} color={palette.primary} />
                <Text style={[typography.titleMd, styles.title]}>Buildings &amp; Zones</Text>
                <Text style={[typography.bodySm, styles.subtitle]}>64 apartments</Text>
              </Pressable>
            </View>
          </View>
        </View>

        {/* Finance, Promos & Support */}
        <View style={styles.section}>
          <Text style={[typography.labelSm, styles.sectionLabel]}>
            FINANCE, PROMOS &amp; SUPPORT
          </Text>
          <View style={styles.listCard}>
            <Pressable
              onPress={() =>
                setModuleSheet({
                  title: 'Payments & Settlements',
                  detail: 'Next daily vendor payout batch (₹3,84,200) scheduled for 9:00 AM.',
                })
              }
              style={styles.listRow}
            >
              <View style={styles.listLeft}>
                <AppIcon name="payments" size={20} color={palette.primary} />
                <Text style={[typography.labelLg, styles.title]}>
                  Payments &amp; Settlements
                </Text>
              </View>
              <Text style={[typography.bodySm, styles.subtitle]}>→</Text>
            </Pressable>

            <Pressable
              onPress={() =>
                setModuleSheet({
                  title: 'Refund Management',
                  detail: '4 open refund requests totalling ₹1,260 awaiting approval.',
                })
              }
              style={[styles.listRow, styles.rowDivider]}
            >
              <View style={styles.listLeft}>
                <AppIcon name="currency_rupee" size={20} color={palette.primary} />
                <Text style={[typography.labelLg, styles.title]}>Refund Management</Text>
              </View>
              <StatusBadge label="4 Open" tone="accent" pill />
            </Pressable>

            <Pressable
              onPress={() =>
                setModuleSheet({
                  title: 'Coupons & Promotions',
                  detail: '8 active city-wide and first-group-order promo rules.',
                })
              }
              style={[styles.listRow, styles.rowDivider]}
            >
              <View style={styles.listLeft}>
                <AppIcon name="local_offer" size={20} color={palette.primary} />
                <Text style={[typography.labelLg, styles.title]}>
                  Coupons &amp; Promotions
                </Text>
              </View>
              <Text style={[typography.bodySm, styles.subtitle]}>8 active</Text>
            </Pressable>

            <Pressable
              onPress={() =>
                setModuleSheet({
                  title: 'Support & Complaints',
                  detail: '7 open support tickets including #TKT-204 (Missing item).',
                })
              }
              style={[styles.listRow, styles.rowDivider]}
            >
              <View style={styles.listLeft}>
                <AppIcon name="support_agent" size={20} color={palette.primary} />
                <Text style={[typography.labelLg, styles.title]}>
                  Support &amp; Complaints
                </Text>
              </View>
              <StatusBadge label="7 Open" tone="error" pill />
            </Pressable>

            <Pressable
              onPress={() => {
                signOut();
                router.replace('/(auth)/role-portal');
              }}
              style={[styles.listRow, styles.rowDivider]}
            >
              <View style={styles.listLeft}>
                <AppIcon name="security" size={20} color={palette.primary} />
                <Text style={[typography.labelLg, styles.title]}>
                  Admin Profile &amp; Switch Role
                </Text>
              </View>
              <Text style={[typography.bodySm, styles.subtitle]}>→</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>

      <BottomSheetModal
        visible={Boolean(moduleSheet)}
        title={moduleSheet?.title ?? ''}
        onClose={() => setModuleSheet(null)}
      >
        <Text style={[typography.bodyMd, styles.subtitle]}>{moduleSheet?.detail}</Text>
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
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.pageMargin,
    gap: spacing.gutterLg,
    paddingBottom: spacing.gutterXl,
  },
  section: {
    gap: spacing.gutterSm,
  },
  sectionLabel: {
    color: palette.onSurfaceVariant,
  },
  grid: {
    gap: spacing.gutterMd,
  },
  gridRow: {
    flexDirection: 'row',
    gap: spacing.gutterMd,
  },
  moduleCard: {
    flex: 1,
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    gap: 8,
    ...cardElevation,
  },
  listCard: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    ...cardElevation,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: 14,
  },
  rowDivider: {
    borderTopWidth: 1,
    borderTopColor: palette.outlineVariant,
  },
  listLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterMd,
  },
});
