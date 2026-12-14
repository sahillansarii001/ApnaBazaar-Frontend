import { type ComponentRef, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { ActionButton } from '@/components/buttons/ActionButton';
import { AppIcon } from '@/components/common/AppIcon';
import { StatusBadge } from '@/components/common/StatusBadge';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';

interface SetPasswordStepProps {
  customerName: string;
  phoneVerified?: boolean;
  isSubmitting: boolean;
  serverError: string | null;
  onCreateAccount: (passwords: {
    password: string;
    confirmPassword: string;
  }) => Promise<void>;
}

export function SetPasswordStep({
  customerName,
  phoneVerified = false,
  isSubmitting,
  serverError,
  onCreateAccount,
}: SetPasswordStepProps) {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [focusedField, setFocusedField] = useState<'password' | 'confirm' | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  const confirmInputRef = useRef<ComponentRef<typeof TextInput>>(null);

  const passwordsMatch =
    password.length >= 6 && confirmPassword.length > 0 && password === confirmPassword;

  const handleSubmit = async () => {
    if (password.length < 6) {
      setLocalError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setLocalError('Passwords do not match. Re-enter both fields identically.');
      return;
    }

    setLocalError(null);
    await onCreateAccount({ password, confirmPassword });
  };

  const displayedError = localError ?? serverError;

  return (
    <View style={styles.formCard}>
      <View style={styles.stepHeaderRow}>
        <StatusBadge label="Step 3 of 3" tone="soft" />
        <View style={styles.verifiedPill}>
          <AppIcon name="verified" size={14} color={palette.primary} />
          <Text style={[typography.labelSm, styles.verifiedLabel]}>
            {phoneVerified ? 'Phone & Email Verified' : 'Email Verified'}
          </Text>
        </View>
      </View>

      <View style={styles.headingBlock}>
        <Text style={[typography.headlineMd, styles.headingTitle]}>Create Password</Text>
        <Text style={[typography.bodySm, styles.mutedText]}>
          Almost done, {customerName || 'Shopper'}. Set your password to finish creating your
          account.
        </Text>
      </View>

      <View style={styles.fieldGroup}>
        <Text style={[typography.labelMd, styles.fieldLabel]}>Password</Text>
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
              focusedField === 'password' ? palette.primary : palette.onSurfaceVariant
            }
          />
          <TextInput
            value={password}
            onFocus={() => setFocusedField('password')}
            onBlur={() => setFocusedField((prev) => (prev === 'password' ? null : prev))}
            onChangeText={(value) => {
              setLocalError(null);
              setPassword(value);
            }}
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            returnKeyType="next"
            submitBehavior="submit"
            onSubmitEditing={() => confirmInputRef.current?.focus()}
            placeholder="Minimum 6 characters"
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
      </View>

      <View style={styles.fieldGroup}>
        <Text style={[typography.labelMd, styles.fieldLabel]}>Confirm Password</Text>
        <View
          style={[
            styles.inputWrapper,
            focusedField === 'confirm' && styles.inputWrapperFocused,
          ]}
        >
          <AppIcon
            name="lock"
            size={18}
            color={
              focusedField === 'confirm' ? palette.primary : palette.onSurfaceVariant
            }
          />
          <TextInput
            ref={confirmInputRef}
            value={confirmPassword}
            onFocus={() => setFocusedField('confirm')}
            onBlur={() => setFocusedField((prev) => (prev === 'confirm' ? null : prev))}
            onChangeText={(value) => {
              setLocalError(null);
              setConfirmPassword(value);
            }}
            secureTextEntry={!showConfirmPassword}
            autoCapitalize="none"
            returnKeyType="go"
            enablesReturnKeyAutomatically
            onSubmitEditing={() => {
              void handleSubmit();
            }}
            placeholder="Re-enter your password"
            placeholderTextColor={palette.onSurfaceVariant}
            style={[typography.bodyMd, styles.textInput]}
          />
          <Pressable
            onPress={() => setShowConfirmPassword((prev) => !prev)}
            hitSlop={8}
            accessibilityLabel={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
          >
            <AppIcon
              name={showConfirmPassword ? 'visibility_off' : 'visibility'}
              size={18}
              color={palette.onSurfaceVariant}
            />
          </Pressable>
        </View>

        {confirmPassword.length > 0 ? (
          <View style={styles.matchStatusRow}>
            <AppIcon
              name={passwordsMatch ? 'check_circle' : 'error_outline'}
              size={14}
              color={passwordsMatch ? palette.primary : palette.error}
            />
            <Text
              style={[
                typography.bodySm,
                { color: passwordsMatch ? palette.primary : palette.error },
              ]}
            >
              {passwordsMatch
                ? 'Passwords match'
                : password.length < 6
                  ? 'Password must be at least 6 characters'
                  : 'Passwords do not match'}
            </Text>
          </View>
        ) : null}
      </View>

      {displayedError ? (
        <View style={styles.errorBanner}>
          <Text style={[typography.bodySm, styles.errorBannerText]}>{displayedError}</Text>
        </View>
      ) : null}

      <ActionButton
        label="Create Account"
        icon="check_circle"
        loading={isSubmitting}
        onPress={() => {
          void handleSubmit();
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  formCard: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterLg,
    gap: spacing.gutterMd,
    ...cardElevation,
  },
  stepHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  verifiedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: palette.primarySoft,
    paddingHorizontal: spacing.gutterSm,
    paddingVertical: 4,
    borderRadius: radii.full,
  },
  verifiedLabel: {
    color: palette.primary,
  },
  headingBlock: {
    gap: 4,
  },
  headingTitle: {
    color: palette.onSurface,
  },
  mutedText: {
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
  matchStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 2,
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
});
