import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { ActionButton } from '@/components/buttons/ActionButton';
import { AppIcon } from '@/components/common/AppIcon';
import { StatusBadge } from '@/components/common/StatusBadge';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';

interface EmailOtpVerificationStepProps {
  email: string;
  emailDispatched: boolean;
  devOtpHints?: {
    emailOtp?: string;
  };
  isSubmitting: boolean;
  isResending: boolean;
  serverError: string | null;
  onEditDetails: () => void;
  onResendOtp: () => Promise<void>;
  onVerifyOtp: (emailOtp: string) => Promise<void>;
}

/** Step 2 of registration: verifies the applicant's 6-digit email OTP before password setup. */
export function EmailOtpVerificationStep({
  email,
  emailDispatched,
  devOtpHints,
  isSubmitting,
  isResending,
  serverError,
  onEditDetails,
  onResendOtp,
  onVerifyOtp,
}: EmailOtpVerificationStepProps) {
  const [emailOtp, setEmailOtp] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [cooldownSeconds, setCooldownSeconds] = useState(30);

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = setInterval(() => {
      setCooldownSeconds((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldownSeconds]);

  const handleSubmitOtp = async () => {
    const cleanEmailOtp = emailOtp.replace(/\D/g, '').trim();
    if (cleanEmailOtp.length !== 6) {
      setLocalError('Enter the 6-digit OTP sent to your email address.');
      return;
    }

    setLocalError(null);
    await onVerifyOtp(cleanEmailOtp);
  };

  const handleResend = async () => {
    if (cooldownSeconds > 0 || isResending) return;
    setLocalError(null);
    setEmailOtp('');
    await onResendOtp();
    setCooldownSeconds(30);
  };

  const displayedError = localError ?? serverError;

  return (
    <View style={styles.formCard}>
      <View style={styles.stepHeaderRow}>
        <StatusBadge label="Step 2 of 3" tone="soft" />
        <Pressable onPress={onEditDetails} hitSlop={8}>
          <Text style={[typography.labelMd, styles.editLink]}>Edit Email</Text>
        </Pressable>
      </View>

      <View style={styles.headingBlock}>
        <Text style={[typography.headlineMd, styles.headingTitle]}>Verify Email Address</Text>
        <Text style={[typography.bodySm, styles.mutedText]}>
          Enter the 6-digit OTP sent to your email address before setting your password.
        </Text>
      </View>

      <View style={styles.channelCard}>
        <View style={styles.channelHeaderRow}>
          <View style={styles.channelIconBadge}>
            <AppIcon name="mail" size={18} color={palette.primary} />
          </View>
          <View style={styles.channelMeta}>
            <Text style={[typography.labelLg, styles.headingTitle]}>Email Address OTP</Text>
            <Text style={[typography.bodySm, styles.mutedText]} numberOfLines={1}>
              {emailDispatched ? `Sent via Resend to ${email}` : `Code for ${email}`}
            </Text>
          </View>
          {emailOtp.length === 6 ? (
            <AppIcon name="check_circle" size={18} color={palette.primary} />
          ) : null}
        </View>

        <TextInput
          value={emailOtp}
          onFocus={() => setIsInputFocused(true)}
          onBlur={() => setIsInputFocused(false)}
          onChangeText={(nextValue) => {
            const digits = nextValue.replace(/\D/g, '').slice(0, 6);
            setLocalError(null);
            setEmailOtp(digits);
          }}
          keyboardType="number-pad"
          maxLength={6}
          textContentType="oneTimeCode"
          returnKeyType="go"
          enablesReturnKeyAutomatically
          onSubmitEditing={() => {
            void handleSubmitOtp();
          }}
          placeholder="••••••"
          placeholderTextColor={palette.onSurfaceVariant}
          style={[
            typography.monoMd,
            styles.otpInput,
            isInputFocused && styles.otpInputFocused,
          ]}
        />

        {devOtpHints?.emailOtp ? (
          <Text style={[typography.bodySm, styles.devHintText]}>
            Resend API inactive — Dev Email OTP: {devOtpHints.emailOtp}
          </Text>
        ) : null}
      </View>

      {displayedError ? (
        <View style={styles.errorBanner}>
          <Text style={[typography.bodySm, styles.errorBannerText]}>{displayedError}</Text>
        </View>
      ) : null}

      <ActionButton
        label="Verify Email & Continue"
        icon="arrow_forward"
        loading={isSubmitting}
        onPress={() => {
          void handleSubmitOtp();
        }}
      />

      <Pressable
        onPress={() => {
          void handleResend();
        }}
        disabled={cooldownSeconds > 0 || isResending}
        style={styles.resendRow}
      >
        <Text
          style={[
            typography.labelMd,
            cooldownSeconds > 0 ? styles.mutedText : styles.editLink,
          ]}
        >
          {isResending
            ? 'Sending new code...'
            : cooldownSeconds > 0
              ? `Resend Email OTP in ${cooldownSeconds}s`
              : 'Resend Email OTP'}
        </Text>
      </Pressable>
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
  editLink: {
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
  channelCard: {
    backgroundColor: palette.background,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    gap: spacing.gutterSm,
  },
  channelHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
  },
  channelIconBadge: {
    width: 34,
    height: 34,
    borderRadius: radii.full,
    backgroundColor: palette.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  channelMeta: {
    flex: 1,
    minWidth: 0,
  },
  otpInput: {
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.md,
    height: 46,
    paddingHorizontal: spacing.gutterMd,
    fontSize: 18,
    letterSpacing: 8,
    textAlign: 'center',
    outlineWidth: 0,
    color: palette.onSurface,
  },
  otpInputFocused: {
    borderColor: palette.primary,
  },
  devHintText: {
    color: palette.primary,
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
  resendRow: {
    alignItems: 'center',
    paddingVertical: 6,
  },
});
