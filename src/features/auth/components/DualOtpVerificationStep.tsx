import { type ComponentRef, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { ActionButton } from '@/components/buttons/ActionButton';
import { AppIcon } from '@/components/common/AppIcon';
import { StatusBadge } from '@/components/common/StatusBadge';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';

interface DualOtpVerificationStepProps {
  phone: string;
  email: string;
  phoneVerificationRequired?: boolean;
  whatsappDispatched: boolean;
  emailDispatched: boolean;
  devOtpHints?: {
    phoneOtp?: string;
    emailOtp?: string;
  };
  isSubmitting: boolean;
  isResending: boolean;
  serverError: string | null;
  onEditDetails: () => void;
  onResendOtps: () => Promise<void>;
  onVerifyOtps: (codes: { phoneOtp?: string; emailOtp: string }) => Promise<void>;
}

export function DualOtpVerificationStep({
  phone,
  email,
  phoneVerificationRequired = false,
  whatsappDispatched,
  emailDispatched,
  devOtpHints,
  isSubmitting,
  isResending,
  serverError,
  onEditDetails,
  onResendOtps,
  onVerifyOtps,
}: DualOtpVerificationStepProps) {
  const [phoneOtp, setPhoneOtp] = useState('');
  const [emailOtp, setEmailOtp] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const [focusedChannel, setFocusedChannel] = useState<'phone' | 'email' | null>(null);
  const [cooldownSeconds, setCooldownSeconds] = useState(30);

  const emailOtpInputRef = useRef<ComponentRef<typeof TextInput>>(null);

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = setInterval(() => {
      setCooldownSeconds((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldownSeconds]);

  const handleSubmitOtps = async () => {
    const cleanPhoneOtp = phoneOtp.replace(/\D/g, '').trim();
    const cleanEmailOtp = emailOtp.replace(/\D/g, '').trim();

    if (phoneVerificationRequired && cleanPhoneOtp.length !== 6) {
      setLocalError('Enter the 6-digit OTP sent to your WhatsApp number.');
      return;
    }
    if (cleanEmailOtp.length !== 6) {
      setLocalError('Enter the 6-digit OTP sent to your email address.');
      return;
    }

    setLocalError(null);
    await onVerifyOtps({
      ...(phoneVerificationRequired ? { phoneOtp: cleanPhoneOtp } : {}),
      emailOtp: cleanEmailOtp,
    });
  };

  const handleResend = async () => {
    if (cooldownSeconds > 0 || isResending) return;
    setLocalError(null);
    setPhoneOtp('');
    setEmailOtp('');
    await onResendOtps();
    setCooldownSeconds(30);
  };

  const displayedError = localError ?? serverError;

  return (
    <View style={styles.formCard}>
      <View style={styles.stepHeaderRow}>
        <StatusBadge label="Step 2 of 3" tone="soft" />
        <Pressable onPress={onEditDetails} hitSlop={8}>
          <Text style={[typography.labelMd, styles.editLink]}>
            {phoneVerificationRequired ? 'Edit Phone / Email' : 'Edit Email'}
          </Text>
        </Pressable>
      </View>

      <View style={styles.headingBlock}>
        <Text style={[typography.headlineMd, styles.headingTitle]}>
          {phoneVerificationRequired ? 'Verify WhatsApp & Email' : 'Verify Email Address'}
        </Text>
        <Text style={[typography.bodySm, styles.mutedText]}>
          {phoneVerificationRequired
            ? 'Enter the 6-digit OTP sent via WhatsApp and the 6-digit Email OTP before setting your password.'
            : 'Enter the 6-digit OTP sent to your email address before setting your password.'}
        </Text>
      </View>

      {phoneVerificationRequired ? (
        <View style={styles.channelCard}>
          <View style={styles.channelHeaderRow}>
            <View style={styles.channelIconBadge}>
              <AppIcon name="whatsapp" size={19} color={palette.primary} />
            </View>
            <View style={styles.channelMeta}>
              <Text style={[typography.labelLg, styles.headingTitle]}>
                WhatsApp Number OTP
              </Text>
              <Text style={[typography.bodySm, styles.mutedText]} numberOfLines={1}>
                {whatsappDispatched
                  ? `Sent via WhatsApp to +91 ${phone.replace(/\D/g, '').slice(-10)}`
                  : `WhatsApp code for +91 ${phone.replace(/\D/g, '').slice(-10)}`}
              </Text>
            </View>
            {phoneOtp.length === 6 ? (
              <AppIcon name="check_circle" size={18} color={palette.primary} />
            ) : null}
          </View>

          <TextInput
            value={phoneOtp}
            onFocus={() => setFocusedChannel('phone')}
            onBlur={() => setFocusedChannel((prev) => (prev === 'phone' ? null : prev))}
            onChangeText={(nextValue) => {
              const digits = nextValue.replace(/\D/g, '').slice(0, 6);
              setLocalError(null);
              setPhoneOtp(digits);
              if (digits.length === 6 && emailOtp.length < 6) {
                emailOtpInputRef.current?.focus();
              }
            }}
            keyboardType="number-pad"
            maxLength={6}
            textContentType="oneTimeCode"
            returnKeyType="next"
            onSubmitEditing={() => emailOtpInputRef.current?.focus()}
            placeholder="••••••"
            placeholderTextColor={palette.onSurfaceVariant}
            style={[
              typography.monoMd,
              styles.otpInput,
              focusedChannel === 'phone' && styles.otpInputFocused,
            ]}
          />

          {devOtpHints?.phoneOtp ? (
            <Text style={[typography.bodySm, styles.devHintText]}>
              WhatsApp API inactive — Dev WhatsApp OTP: {devOtpHints.phoneOtp}
            </Text>
          ) : null}
        </View>
      ) : null}

      {/* Email OTP Verification Section */}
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
          ref={emailOtpInputRef}
          value={emailOtp}
          onFocus={() => setFocusedChannel('email')}
          onBlur={() => setFocusedChannel((prev) => (prev === 'email' ? null : prev))}
          onChangeText={(nextValue) => {
            const digits = nextValue.replace(/\D/g, '').slice(0, 6);
            setLocalError(null);
            setEmailOtp(digits);
          }}
          keyboardType="number-pad"
          maxLength={6}
          returnKeyType="go"
          enablesReturnKeyAutomatically
          onSubmitEditing={() => {
            void handleSubmitOtps();
          }}
          placeholder="••••••"
          placeholderTextColor={palette.onSurfaceVariant}
          style={[
            typography.monoMd,
            styles.otpInput,
            focusedChannel === 'email' && styles.otpInputFocused,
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
        label={phoneVerificationRequired ? 'Verify OTPs & Continue' : 'Verify Email & Continue'}
        icon="arrow_forward"
        loading={isSubmitting}
        onPress={() => {
          void handleSubmitOtps();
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
              ? phoneVerificationRequired
                ? `Resend both OTPs in ${cooldownSeconds}s`
                : `Resend Email OTP in ${cooldownSeconds}s`
              : phoneVerificationRequired
                ? 'Resend WhatsApp & Email OTPs'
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
