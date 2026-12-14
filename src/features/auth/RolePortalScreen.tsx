import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { z } from 'zod';
import { ActionButton } from '@/components/buttons/ActionButton';
import { BrandLockup } from '@/components/common/BrandLockup';
import { StatusBadge } from '@/components/common/StatusBadge';
import { appEnv } from '@/constants/env';
import {
  ROLE_WORKSPACE_OPTIONS,
  RoleWorkspaceList,
} from '@/features/auth/components/RoleWorkspaceList';
import { ROLE_DEMO_PHONES, useSessionStore } from '@/store/sessionStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { UserRole } from '@/types/domain';

const signInFormSchema = z.object({
  phone: z
    .string()
    .trim()
    .min(10, 'Enter a valid 10-digit mobile number'),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters'),
  role: z.enum(['customer', 'vendor', 'delivery', 'super-admin', 'building-admin']),
});

type SignInFormValues = z.infer<typeof signInFormSchema>;

export function RolePortalScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const isAuthenticating = useSessionStore((state) => state.isAuthenticating);
  const authError = useSessionStore((state) => state.authError);
  const clearAuthError = useSessionStore((state) => state.clearAuthError);
  const loginWithCredentials = useSessionStore((state) => state.loginWithCredentials);

  const {
    control,
    handleSubmit,
    setValue,
    getValues,
    formState: { errors },
  } = useForm<SignInFormValues>({
    resolver: zodResolver(signInFormSchema),
    defaultValues: {
      phone: '9845012345',
      password: 'ApnaBazaar@2026',
      role: 'customer',
    },
  });

  const selectedRole = useWatch({ control, name: 'role' });

  const executeRoleSignIn = async (
    role: UserRole,
    phoneDigits: string,
    passwordValue: string
  ) => {
    try {
      const authenticated = await loginWithCredentials({
        phone: phoneDigits,
        password: passwordValue,
        role,
      });
      const matchingWorkspace = ROLE_WORKSPACE_OPTIONS.find(
        (workspace) => workspace.role === authenticated.role
      );
      router.replace(matchingWorkspace?.entryRoute ?? '/(customer)');
    } catch {
      // Error surfaced directly from sessionStore.authError
    }
  };

  const handleSignInSubmit = (formValues: SignInFormValues) => {
    void executeRoleSignIn(formValues.role, formValues.phone, formValues.password);
  };

  const handleWorkspaceCardSelect = (targetRole: UserRole) => {
    clearAuthError();
    const rolePhone = ROLE_DEMO_PHONES[targetRole];
    setValue('role', targetRole);
    setValue('phone', rolePhone);
    const currentPassword = getValues('password') || 'ApnaBazaar@2026';
    void executeRoleSignIn(targetRole, rolePhone, currentPassword);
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
        <View style={styles.signInHeader}>
          <Text style={[typography.titleMd, styles.sectionTitle]}>Role-Based Sign In</Text>
          <StatusBadge
            label={appEnv.useMockData ? 'Offline Seed' : 'Live API'}
            tone={appEnv.useMockData ? 'neutral' : 'primary'}
            pill
          />
        </View>
        <Text style={[typography.bodySm, styles.sectionSubtitle]}>
          Sign in with your mobile number &amp; password, or pick a workspace below.
        </Text>

        <View style={styles.roleChipsRow}>
          {ROLE_WORKSPACE_OPTIONS.map((workspaceOption) => {
            const isActive = selectedRole === workspaceOption.role;
            return (
              <Pressable
                key={workspaceOption.role}
                onPress={() => {
                  clearAuthError();
                  setValue('role', workspaceOption.role);
                  setValue('phone', ROLE_DEMO_PHONES[workspaceOption.role]);
                }}
                style={[styles.rolePill, isActive && styles.rolePillSelected]}
              >
                <Text
                  style={[
                    typography.labelSm,
                    { color: isActive ? palette.onPrimary : palette.onSurfaceVariant },
                  ]}
                >
                  {workspaceOption.title.replace(' App', '')}
                </Text>
              </Pressable>
            );
          })}
        </View>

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
                  onChangeText={(nextValue) => {
                    clearAuthError();
                    onChange(nextValue);
                  }}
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

        <View style={styles.fieldGroup}>
          <Text style={[typography.labelMd, styles.fieldLabel]}>Password</Text>
          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, value } }) => (
              <View style={styles.phoneInputWrapper}>
                <TextInput
                  value={value}
                  onChangeText={(nextValue) => {
                    clearAuthError();
                    onChange(nextValue);
                  }}
                  secureTextEntry
                  placeholder="Enter your password"
                  placeholderTextColor={palette.onSurfaceVariant}
                  style={[typography.bodyMd, styles.phoneTextInput]}
                />
              </View>
            )}
          />
          {errors.password ? (
            <Text style={[typography.bodySm, styles.errorText]}>
              {errors.password.message}
            </Text>
          ) : null}
        </View>

        {authError ? (
          <View style={styles.errorBanner}>
            <Text style={[typography.bodySm, styles.errorBannerText]}>{authError}</Text>
          </View>
        ) : null}

        <ActionButton
          label={`Sign in to ${selectedWorkspaceTitle}`}
          loading={isAuthenticating}
          onPress={handleSubmit(handleSignInSubmit)}
          icon="arrow_forward"
        />

        <Pressable
          onPress={() => {
            clearAuthError();
            router.push('/(auth)/register');
          }}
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
        onOpenWorkspace={handleWorkspaceCardSelect}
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
  signInHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  sectionTitle: {
    color: palette.onSurface,
  },
  sectionSubtitle: {
    color: palette.onSurfaceVariant,
    marginTop: -4,
  },
  roleChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  rolePill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.full,
    backgroundColor: palette.background,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
  },
  rolePillSelected: {
    backgroundColor: palette.primary,
    borderColor: palette.primary,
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
  errorBanner: {
    backgroundColor: palette.errorContainer,
    borderRadius: radii.md,
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: spacing.gutterSm,
  },
  errorBannerText: {
    color: palette.onErrorContainer,
  },
  registerLink: {
    alignItems: 'center',
    paddingVertical: 4,
  },
  registerLinkText: {
    color: palette.primary,
  },
});
