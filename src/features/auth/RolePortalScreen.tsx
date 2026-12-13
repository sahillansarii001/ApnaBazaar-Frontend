import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { z } from 'zod';
import { ActionButton } from '@/components/buttons/ActionButton';
import { BrandLockup } from '@/components/common/BrandLockup';
import { StatusBadge } from '@/components/common/StatusBadge';
import {
  ROLE_WORKSPACE_OPTIONS,
  RoleWorkspaceList,
} from '@/features/auth/components/RoleWorkspaceList';
import { useSessionStore } from '@/store/sessionStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { UserRole } from '@/types/domain';

const signInFormSchema = z.object({
  phone: z
    .string()
    .trim()
    .min(10, 'Enter a valid 10-digit mobile number'),
  role: z.enum(['customer', 'vendor', 'delivery', 'super-admin', 'building-admin']),
});

type SignInFormValues = z.infer<typeof signInFormSchema>;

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
    resolver: zodResolver(signInFormSchema),
    defaultValues: {
      phone: '9845012345',
      role: 'customer',
    },
  });

  const selectedRole = useWatch({ control, name: 'role' });

  const navigateToRoleWorkspace = (role: UserRole, mobileDigits?: string) => {
    switchRole(role, undefined, mobileDigits ? `+91 ${mobileDigits}` : undefined);
    const matchingWorkspace = ROLE_WORKSPACE_OPTIONS.find(
      (workspace) => workspace.role === role
    );
    router.replace(matchingWorkspace?.entryRoute ?? '/(customer)');
  };

  const handleSignInSubmit = (formValues: SignInFormValues) => {
    navigateToRoleWorkspace(formValues.role, formValues.phone);
  };

  const selectedWorkspaceTitle =
    ROLE_WORKSPACE_OPTIONS.find((workspace) => workspace.role === selectedRole)?.title ?? 'App';

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={[
        styles.scrollContent,
        {
          paddingTop: Math.max(insets.top + 12, 24),
          paddingBottom: Math.max(insets.bottom + 24, 32),
        },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.brandIntroCard}>
        <View style={styles.brandHeaderRow}>
          <BrandLockup size="large" showTagline />
          <StatusBadge label="5 Portals" tone="soft" pill />
        </View>
        <Text style={[typography.bodyMd, styles.brandSubtitle]}>
          Multi-vendor neighbourhood grocery marketplace with live Group Deals.
        </Text>
      </View>

      <View style={styles.signInCard}>
        <Text style={[typography.titleMd, styles.sectionTitle]}>Sign in with mobile</Text>
        <Text style={[typography.bodySm, styles.sectionSubtitle]}>
          Select your role below or enter a mobile number to sign in.
        </Text>

        <View style={styles.fieldGroup}>
          <Text style={[typography.labelMd, styles.fieldLabel]}>Mobile Number</Text>
          <Controller
            control={control}
            name="phone"
            render={({ field: { onChange, value } }) => (
              <View style={styles.phoneInputWrapper}>
                <Text style={[typography.labelLg, styles.countryPrefix]}>+91</Text>
                <TextInput
                  value={value}
                  onChangeText={onChange}
                  keyboardType="phone-pad"
                  placeholder="9845012345"
                  placeholderTextColor={palette.onSurfaceVariant}
                  style={[typography.bodyMd, styles.phoneTextInput]}
                />
              </View>
            )}
          />
          {errors.phone ? (
            <Text style={[typography.bodySm, styles.errorText]}>{errors.phone.message}</Text>
          ) : null}
        </View>

        <ActionButton
          label={`Continue to ${selectedWorkspaceTitle}`}
          onPress={handleSubmit(handleSignInSubmit)}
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

      <RoleWorkspaceList
        selectedRole={selectedRole}
        onOpenWorkspace={(targetRole) => {
          setValue('role', targetRole);
          navigateToRoleWorkspace(targetRole);
        }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.background,
  },
  scrollContent: {
    paddingHorizontal: spacing.pageMargin,
    gap: spacing.gutterLg,
  },
  brandIntroCard: {
    backgroundColor: palette.surface,
    borderRadius: radii.xl,
    padding: spacing.gutterLg,
    gap: spacing.gutterSm,
    ...cardElevation,
  },
  brandHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  brandSubtitle: {
    color: palette.onSurfaceVariant,
  },
  signInCard: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterLg,
    gap: spacing.gutterMd,
    ...cardElevation,
  },
  sectionTitle: {
    color: palette.onSurface,
  },
  sectionSubtitle: {
    color: palette.onSurfaceVariant,
    marginTop: -6,
  },
  fieldGroup: {
    gap: spacing.gutterXs,
  },
  fieldLabel: {
    color: palette.onSurface,
  },
  phoneInputWrapper: {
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
  countryPrefix: {
    color: palette.primary,
  },
  phoneTextInput: {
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
});
