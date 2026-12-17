import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { type ComponentRef, useEffect, useRef, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { z } from 'zod';
import { ActionButton } from '@/components/buttons/ActionButton';
import { AppIcon } from '@/components/common/AppIcon';
import { BrandLockup } from '@/components/common/BrandLockup';
import {
  isPartnerApprovalPending,
  resolvePostAuthRoute,
} from '@/constants/roleRoutes';
import { useSessionStore } from '@/store/sessionStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import { RefreshableScrollView } from '@/components/common/RefreshableScrollView';
import { useWorkspaceRefresh } from '@/hooks/useWorkspaceRefresh';

const signInFormSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(3, 'Enter your email or mobile number')
    .refine(
      (val) => val.includes('@') || val.replace(/\D/g, '').length >= 10,
      'Enter a valid email address or 10-digit mobile number'
    ),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type SignInFormValues = z.infer<typeof signInFormSchema>;

interface RolePortalScreenProps {
  onBrowseBack?: () => void;
}

export function RolePortalScreen({ onBrowseBack }: RolePortalScreenProps = {}) {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const session = useSessionStore((state) => state.session);
  const isAuthenticating = useSessionStore((state) => state.isAuthenticating);
  const authError = useSessionStore((state) => state.authError);
  const pendingAuthAction = useSessionStore((state) => state.pendingAuthAction);
  const clearAuthError = useSessionStore((state) => state.clearAuthError);
  const clearPendingAuthAction = useSessionStore((state) => state.clearPendingAuthAction);
  const loginWithCredentials = useSessionStore((state) => state.loginWithCredentials);

  useEffect(() => {
    if (!session) return;
    if (session.role === 'customer' && pendingAuthAction?.redirectRoute) {
      return;
    }
    router.replace(resolvePostAuthRoute(session));
  }, [session, pendingAuthAction, router]);

  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState<'identifier' | 'password' | null>(null);
  const passwordInputRef = useRef<ComponentRef<typeof TextInput>>(null);

  const {
    control,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<SignInFormValues>({
    resolver: zodResolver(signInFormSchema),
    defaultValues: {
      identifier: '',
      password: '',
    },
  });

  const handleBackToBrowsing = () => {
    clearAuthError();
    clearPendingAuthAction();
    if (onBrowseBack) {
      onBrowseBack();
      return;
    }
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace('/(customer)');
  };

  const handleSignInSubmit = async (formValues: SignInFormValues) => {
    try {
      const authenticated = await loginWithCredentials({
        identifier: formValues.identifier,
        password: formValues.password,
      });
      if (
        authenticated.role === 'customer' &&
        !isPartnerApprovalPending(authenticated) &&
        pendingAuthAction?.redirectRoute
      ) {
        const destination = pendingAuthAction.redirectRoute;
        if (!pendingAuthAction.autoOpenCheckout) {
          clearPendingAuthAction();
        }
        router.replace(destination);
        return;
      }
      clearPendingAuthAction();
      router.replace(resolvePostAuthRoute(authenticated));
    } catch {
      // Surfacing error directly via sessionStore.authError
    }
  };

  const submitSignIn = handleSubmit((values) => {
    if (!isAuthenticating) {
      void handleSignInSubmit(values);
    }
  });

  const { refreshing, onRefresh, isLoading } = useWorkspaceRefresh();


  return (
    <RefreshableScrollView refreshing={refreshing} onRefresh={onRefresh} isLoading={isLoading}
      style={styles.screen}
      contentContainerStyle={[
        styles.scrollContent,
        {
          paddingTop: Math.max(insets.top + 12, 24),
          paddingBottom: Math.max(insets.bottom + 24, 32),
        },
      ]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <Pressable
        onPress={handleBackToBrowsing}
        accessibilityRole="button"
        accessibilityLabel="Continue browsing home"
        style={styles.backRowButton}
      >
        <AppIcon name="arrow_back" size={18} color={palette.primary} />
        <Text style={[typography.labelMd, styles.backRowLabel]}>Continue Browsing</Text>
      </Pressable>

      <View style={styles.brandIntroCard}>
        <View style={styles.brandLogoCenter}>
          <BrandLockup size="large" showTagline />
        </View>
        <Text style={[typography.bodyMd, styles.brandSubtitle]}>
          Welcome back. Sign in with your registered email or phone to open your account.
        </Text>
      </View>

      <View style={styles.signInCard}>
        <View style={styles.signInHeader}>
          <Text style={[typography.headlineMd, styles.sectionTitle]}>Sign In</Text>
          <Text style={[typography.bodySm, styles.sectionSubtitle]}>
            Your workspace and dashboard open automatically based on your account.
          </Text>
        </View>

        {pendingAuthAction?.reason ? (
          <View style={styles.reasonBanner}>
            <AppIcon name="shopping_bag" size={16} color={palette.primary} />
            <Text style={[typography.bodySm, styles.reasonBannerText]}>
              {pendingAuthAction.reason}
            </Text>
          </View>
        ) : null}

        <View style={styles.fieldGroup}>
          <Text style={[typography.labelMd, styles.fieldLabel]}>Email or Mobile Number</Text>
          <Controller
            control={control}
            name="identifier"
            render={({ field: { onChange, onBlur, value } }) => (
              <View
                style={[
                  styles.inputWrapper,
                  focusedField === 'identifier' && styles.inputWrapperFocused,
                ]}
              >
                <AppIcon
                  name="person"
                  size={18}
                  color={
                    focusedField === 'identifier'
                      ? palette.primary
                      : palette.onSurfaceVariant
                  }
                />
                <TextInput
                  value={value}
                  onFocus={() => setFocusedField('identifier')}
                  onBlur={() => {
                    setFocusedField((prev) => (prev === 'identifier' ? null : prev));
                    onBlur();
                  }}
                  onChangeText={(nextValue) => {
                    clearAuthError();
                    onChange(nextValue);
                  }}
                  autoCapitalize="none"
                  autoCorrect={false}
                  keyboardType="email-address"
                  returnKeyType="next"
                  submitBehavior="submit"
                  onSubmitEditing={() => {
                    if (getValues('password').length >= 6) {
                      void submitSignIn();
                      return;
                    }
                    passwordInputRef.current?.focus();
                  }}
                  placeholder="name@example.com or 9845012345"
                  placeholderTextColor={palette.onSurfaceVariant}
                  style={[typography.bodyMd, styles.textInput]}
                />
              </View>
            )}
          />
          {errors.identifier ? (
            <Text style={[typography.bodySm, styles.errorText]}>
              {errors.identifier.message}
            </Text>
          ) : null}
        </View>

        <View style={styles.fieldGroup}>
          <Text style={[typography.labelMd, styles.fieldLabel]}>Password</Text>
          <Controller
            control={control}
            name="password"
            render={({ field: { onChange, onBlur, value } }) => (
              <View
                style={[
                  styles.inputWrapper,
                  focusedField === 'password' && styles.inputWrapperFocused,
                ]}
              >
                <AppIcon
                  name="lock"
                  size={18}
                  color={
                    focusedField === 'password'
                      ? palette.primary
                      : palette.onSurfaceVariant
                  }
                />
                <TextInput
                  ref={passwordInputRef}
                  value={value}
                  onFocus={() => setFocusedField('password')}
                  onBlur={() => {
                    setFocusedField((prev) => (prev === 'password' ? null : prev));
                    onBlur();
                  }}
                  onChangeText={(nextValue) => {
                    clearAuthError();
                    onChange(nextValue);
                  }}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  returnKeyType="go"
                  enablesReturnKeyAutomatically
                  onSubmitEditing={() => {
                    void submitSignIn();
                  }}
                  placeholder="Enter your password"
                  placeholderTextColor={palette.onSurfaceVariant}
                  style={[typography.bodyMd, styles.textInput]}
                />
                <Pressable
                  onPress={() => setShowPassword((prev) => !prev)}
                  hitSlop={8}
                  accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
                >
                  <AppIcon
                    name={showPassword ? 'visibility_off' : 'visibility'}
                    size={18}
                    color={palette.onSurfaceVariant}
                  />
                </Pressable>
              </View>
            )}
          />
          {errors.password ? (
            <Text style={[typography.bodySm, styles.errorText]}>{errors.password.message}</Text>
          ) : null}
        </View>

        {authError ? (
          <View style={styles.errorBanner}>
            <Text style={[typography.bodySm, styles.errorBannerText]}>{authError}</Text>
          </View>
        ) : null}

        <ActionButton
          label="Sign In"
          loading={isAuthenticating}
          onPress={() => {
            void submitSignIn();
          }}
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
    </RefreshableScrollView>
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
  backRowButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.gutterXs,
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: 6,
    borderRadius: radii.full,
    backgroundColor: palette.primarySoft,
  },
  backRowLabel: {
    color: palette.primary,
  },
  reasonBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
    backgroundColor: palette.primarySoft,
    borderRadius: radii.md,
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: spacing.gutterSm,
  },
  reasonBannerText: {
    flex: 1,
    color: palette.primary,
  },
  brandIntroCard: {
    backgroundColor: palette.surface,
    borderRadius: radii.xl,
    padding: spacing.gutterLg,
    alignItems: 'center',
    gap: spacing.gutterSm,
    ...cardElevation,
  },
  brandLogoCenter: {
    alignItems: 'center',
  },
  brandSubtitle: {
    color: palette.onSurfaceVariant,
    textAlign: 'center',
  },
  signInCard: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterLg,
    gap: spacing.gutterMd,
    ...cardElevation,
  },
  signInHeader: {
    gap: 4,
  },
  sectionTitle: {
    color: palette.onSurface,
  },
  sectionSubtitle: {
    color: palette.onSurfaceVariant,
  },
  fieldGroup: {
    gap: spacing.gutterXs,
  },
  fieldLabel: {
    color: palette.onSurface,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: palette.background,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.md,
    paddingHorizontal: spacing.gutterMd,
    height: 46,
    gap: spacing.gutterSm,
  },
  inputWrapperFocused: {
    borderColor: palette.primary,
    backgroundColor: palette.surface,
  },
  textInput: {
    flex: 1,
    minWidth: 0,
    height: '100%',
    paddingVertical: 0,
    backgroundColor: 'transparent',
    outlineWidth: 0,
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
    paddingVertical: 6,
  },
  registerLinkText: {
    color: palette.primary,
  },
});
