import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { z } from 'zod';
import { ActionButton } from '@/components/ActionButton';
import { AppIcon } from '@/components/AppIcon';
import { BrandLockup } from '@/components/BrandLockup';
import { StatusBadge } from '@/components/StatusBadge';
import { useSessionStore } from '@/store/sessionStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { UserRole } from '@/types/domain';

const signInSchema = z.object({
  phone: z
    .string()
    .trim()
    .min(10, 'Enter a valid 10-digit mobile number'),
  role: z.enum(['customer', 'vendor', 'delivery', 'super-admin', 'building-admin']),
});

type SignInFormValues = z.infer<typeof signInSchema>;

const ROLE_CARDS: {
  role: UserRole;
  title: string;
  subtitle: string;
  icon: string;
  badge: string;
  route: '/(customer)' | '/(vendor)' | '/(delivery)' | '/(super-admin)' | '/(building-admin)';
}[] = [
  {
    role: 'customer',
    title: 'Customer App',
    subtitle: 'Browse kirana shops, Group Deals & Multi-Shop Cart',
    icon: 'shopping_bag',
    badge: '5 Screens',
    route: '/(customer)',
  },
  {
    role: 'vendor',
    title: 'Vendor App',
    subtitle: 'Sharma Grocery • Orders, inventory, deals & payouts',
    icon: 'storefront',
    badge: '5 Screens',
    route: '/(vendor)',
  },
  {
    role: 'delivery',
    title: 'Delivery Partner App',
    subtitle: 'Vikram Singh • Route map, QR pickup & handover',
    icon: 'two_wheeler',
    badge: '6 Screens',
    route: '/(delivery)',
  },
  {
    role: 'super-admin',
    title: 'Super Admin App',
    subtitle: 'Platform GMV, KYC approvals, orders & analytics',
    icon: 'bar_chart',
    badge: '6 Screens',
    route: '/(super-admin)',
  },
  {
    role: 'building-admin',
    title: 'Building Admin App',
    subtitle: 'Green Heights • Flats, residents, slots & notices',
    icon: 'apartment',
    badge: '6 Screens',
    route: '/(building-admin)',
  },
];

export function RolePortalScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const switchRole = useSessionStore((state) => state.switchRole);

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<SignInFormValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      phone: '9845012345',
      role: 'customer',
    },
  });

  const selectedRole = useWatch({ control, name: 'role' });

  const openRole = (role: UserRole, phone?: string) => {
    switchRole(role, undefined, phone ? `+91 ${phone}` : undefined);
    const card = ROLE_CARDS.find((item) => item.role === role);
    router.replace(card?.route ?? '/(customer)');
  };

  const onSubmit = (values: SignInFormValues) => {
    openRole(values.role, values.phone);
  };

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: Math.max(insets.top + 12, 24),
          paddingBottom: Math.max(insets.bottom + 24, 32),
        },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.brandCard}>
        <View style={styles.brandTop}>
          <BrandLockup size="large" showTagline />
          <StatusBadge label="Stitch 28 Screens" tone="soft" pill />
        </View>
        <Text style={[typography.bodyMd, styles.brandBody]}>
          Smart multi-vendor neighbourhood grocery marketplace with live Group Deals.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={[typography.titleMd, styles.sectionTitle]}>Sign in with mobile</Text>
        <Text style={[typography.bodySm, styles.sectionSub]}>
          Select your interface role or jump straight into any portal below.
        </Text>

        <View style={styles.fieldGroup}>
          <Text style={[typography.labelMd, styles.fieldLabel]}>Mobile Number</Text>
          <Controller
            control={control}
            name="phone"
            render={({ field: { onChange, value } }) => (
              <View style={styles.phoneInputRow}>
                <Text style={[typography.labelLg, styles.countryCode]}>+91</Text>
                <TextInput
                  value={value}
                  onChangeText={onChange}
                  keyboardType="phone-pad"
                  placeholder="9845012345"
                  placeholderTextColor={palette.onSurfaceVariant}
                  style={[typography.bodyMd, styles.input]}
                />
              </View>
            )}
          />
          {errors.phone ? (
            <Text style={[typography.bodySm, styles.errorText]}>{errors.phone.message}</Text>
          ) : null}
        </View>

        <ActionButton
          label={`Continue to ${ROLE_CARDS.find((c) => c.role === selectedRole)?.title ?? 'App'}`}
          onPress={handleSubmit(onSubmit)}
          icon="arrow_forward"
        />

        <Pressable
          onPress={() => router.push('/(auth)/register')}
          accessibilityRole="button"
          style={styles.registerLink}
        >
          <Text style={[typography.labelMd, styles.registerLinkText]}>
            New to Apna बाजार? Create account
          </Text>
        </Pressable>
      </View>

      <View style={styles.portalList}>
        <Text style={[typography.titleMd, styles.sectionTitle]}>Open Role Workspace</Text>
        {ROLE_CARDS.map((card) => {
          const isSelected = selectedRole === card.role;
          return (
            <Pressable
              key={card.role}
              onPress={() => {
                setValue('role', card.role);
                openRole(card.role);
              }}
              style={({ pressed }) => [
                styles.roleCard,
                isSelected && styles.roleCardSelected,
                pressed && styles.roleCardPressed,
              ]}
            >
              <View style={styles.roleIconBox}>
                <AppIcon name={card.icon} size={22} color={palette.primary} />
              </View>
              <View style={styles.roleMeta}>
                <View style={styles.roleHeaderRow}>
                  <Text style={[typography.titleMd, styles.roleTitle]}>{card.title}</Text>
                  <StatusBadge label={card.badge} tone="soft" pill />
                </View>
                <Text style={[typography.bodySm, styles.roleSubtitle]}>{card.subtitle}</Text>
              </View>
              <AppIcon name="arrow_forward" size={18} color={palette.primary} />
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.background,
  },
  content: {
    paddingHorizontal: spacing.pageMargin,
    gap: spacing.gutterLg,
  },
  brandCard: {
    backgroundColor: palette.surface,
    borderRadius: radii.xl,
    padding: spacing.gutterLg,
    gap: spacing.gutterSm,
    ...cardElevation,
  },
  brandTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  brandBody: {
    color: palette.onSurfaceVariant,
  },
  card: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterLg,
    gap: spacing.gutterMd,
    ...cardElevation,
  },
  sectionTitle: {
    color: palette.onSurface,
  },
  sectionSub: {
    color: palette.onSurfaceVariant,
    marginTop: -6,
  },
  fieldGroup: {
    gap: spacing.gutterXs,
  },
  fieldLabel: {
    color: palette.onSurface,
  },
  phoneInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: palette.background,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.md,
    paddingHorizontal: spacing.gutterMd,
    height: 44,
    gap: spacing.gutterSm,
  },
  countryCode: {
    color: palette.primary,
  },
  input: {
    flex: 1,
    color: palette.onSurface,
  },
  errorText: {
    color: palette.error,
  },
  registerLink: {
    alignItems: 'center',
    paddingVertical: 4,
  },
  registerLinkText: {
    color: palette.primary,
  },
  portalList: {
    gap: spacing.gutterSm,
  },
  roleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterMd,
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    ...cardElevation,
  },
  roleCardSelected: {
    borderColor: palette.primary,
  },
  roleCardPressed: {
    backgroundColor: palette.surfaceContainerLow,
  },
  roleIconBox: {
    width: 44,
    height: 44,
    borderRadius: radii.default,
    backgroundColor: palette.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleMeta: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
  roleHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterXs,
  },
  roleTitle: {
    color: palette.onSurface,
    flexShrink: 1,
  },
  roleSubtitle: {
    color: palette.onSurfaceVariant,
  },
});
