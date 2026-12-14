import * as Linking from 'expo-linking';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { ActionButton } from '@/components/buttons/ActionButton';
import { AppIcon } from '@/components/common/AppIcon';
import { StatusBadge } from '@/components/common/StatusBadge';
import { appEnv } from '@/constants/env';
import { authService } from '@/services/authService';
import type {
  DigiLockerInitiateResponse,
  DigiLockerVerifiedResult,
} from '@/types/api';
import { palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';

interface DeliveryDigiLockerCardProps {
  applicantName: string;
  verifiedResult: DigiLockerVerifiedResult | null;
  errorText?: string;
  onVerified: (result: DigiLockerVerifiedResult | null) => void;
}

function formatAadhaarGrouped(rawDigits: string): string {
  const digits = rawDigits.replace(/\D/g, '').slice(0, 12);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

export function DeliveryDigiLockerCard({
  applicantName,
  verifiedResult,
  errorText,
  onVerified,
}: DeliveryDigiLockerCardProps) {
  const [sessionInfo, setSessionInfo] = useState<DigiLockerInitiateResponse | null>(null);
  const [aadhaarInput, setAadhaarInput] = useState('');
  const [sandboxOtp, setSandboxOtp] = useState('');
  const [isInitiating, setIsInitiating] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [focusedField, setFocusedField] = useState<'aadhaar' | 'otp' | null>(null);

  const handleStartDigiLocker = async () => {
    const resolvedName = applicantName.trim() || 'Delivery Partner';
    setLocalError(null);
    setIsInitiating(true);
    try {
      if (appEnv.useMockData) {
        setSessionInfo({
          sessionId: `mock-dl-${Date.now()}`,
          mode: 'dev-sandbox',
          status: 'PENDING',
          sandboxOtpHint: '123456',
        });
        return;
      }

      const initiated = await authService.initiateDigiLocker(resolvedName);
      setSessionInfo(initiated);

      if (initiated.mode === 'live-oauth' && initiated.authorizeUrl) {
        await Linking.openURL(initiated.authorizeUrl);
      }
    } catch (error) {
      setLocalError(
        error instanceof Error
          ? error.message
          : 'Unable to connect to DigiLocker right now.'
      );
    } finally {
      setIsInitiating(false);
    }
  };

  const handleVerifySandboxAadhaar = async () => {
    if (!sessionInfo) return;
    const digits = aadhaarInput.replace(/\D/g, '');
    if (!/^[2-9]\d{11}$/.test(digits)) {
      setLocalError('Enter a valid 12-digit Aadhaar number (cannot start with 0 or 1).');
      return;
    }
    if (sandboxOtp.trim().length !== 6) {
      setLocalError('Enter the 6-digit DigiLocker Aadhaar OTP.');
      return;
    }

    setLocalError(null);
    setIsVerifying(true);
    try {
      if (appEnv.useMockData) {
        if (sandboxOtp.trim() !== '123456') {
          throw new Error('Use sandbox UIDAI OTP 123456');
        }
        onVerified({
          sessionId: sessionInfo.sessionId,
          status: 'VERIFIED',
          mode: 'dev-sandbox',
          maskedAadhaar: `XXXX-XXXX-${digits.slice(-4)}`,
          verifiedHolderName: applicantName.trim() || 'Delivery Partner',
          digiLockerRefId: `DL-MOCK-${digits.slice(-4)}`,
          digiLockerVerificationToken: 'mock-digilocker-token',
        });
        setSessionInfo(null);
        return;
      }

      const verified = await authService.verifyDigiLockerSandbox({
        sessionId: sessionInfo.sessionId,
        aadhaarNumber: digits,
        otp: sandboxOtp.trim(),
      });
      onVerified(verified);
      setSessionInfo(null);
    } catch (error) {
      setLocalError(
        error instanceof Error
          ? error.message
          : 'DigiLocker Aadhaar verification failed.'
      );
    } finally {
      setIsVerifying(false);
    }
  };

  const handleCheckOAuthStatus = async () => {
    if (!sessionInfo) return;
    setLocalError(null);
    setIsVerifying(true);
    try {
      const statusResult = await authService.fetchDigiLockerStatus(sessionInfo.sessionId);
      if (
        statusResult.status === 'VERIFIED' &&
        statusResult.digiLockerVerificationToken
      ) {
        onVerified(statusResult);
        setSessionInfo(null);
        return;
      }
      setLocalError(
        'DigiLocker authorization is still pending. Complete consent in DigiLocker and tap Check Status.'
      );
    } catch (error) {
      setLocalError(
        error instanceof Error ? error.message : 'Unable to fetch DigiLocker status.'
      );
    } finally {
      setIsVerifying(false);
    }
  };

  const displayedError = localError ?? errorText;

  return (
    <View style={styles.sectionWrapper}>
      <View style={styles.sectionDivider} />

      <View style={styles.headerRow}>
        <View style={styles.headerTextCol}>
          <Text style={[typography.titleMd, styles.headingTitle]}>
            Aadhaar KYC via DigiLocker *
          </Text>
          <Text style={[typography.bodySm, styles.mutedText]}>
            Verify your Aadhaar through DigiLocker before WhatsApp &amp; Email OTP
          </Text>
        </View>
        <StatusBadge
          label={verifiedResult ? 'Verified' : 'Required'}
          tone={verifiedResult ? 'primary' : 'soft'}
        />
      </View>

      {verifiedResult?.digiLockerVerificationToken ? (
        <View style={styles.verifiedCard}>
          <View style={styles.verifiedLeft}>
            <View style={styles.verifiedIconCircle}>
              <AppIcon name="verified" size={20} color={palette.primary} />
            </View>
            <View style={styles.verifiedMeta}>
              <Text style={[typography.labelLg, styles.headingTitle]}>
                DigiLocker Aadhaar Verified
              </Text>
              <Text style={[typography.monoMd, styles.primaryText]}>
                {verifiedResult.maskedAadhaar ?? 'XXXX-XXXX-0000'}
              </Text>
            </View>
          </View>
          <Pressable
            onPress={() => {
              onVerified(null);
              setAadhaarInput('');
              setSandboxOtp('');
              setSessionInfo(null);
            }}
            style={styles.changePill}
          >
            <Text style={[typography.labelSm, styles.primaryText]}>Re-verify</Text>
          </Pressable>
        </View>
      ) : sessionInfo?.mode === 'dev-sandbox' ? (
        <View style={styles.sandboxPanel}>
          <View style={styles.sandboxBanner}>
            <AppIcon name="shield" size={16} color={palette.primary} />
            <Text style={[typography.bodySm, styles.sandboxBannerText]}>
              DigiLocker Dev Sandbox — Enter 12-digit Aadhaar and UIDAI OTP{' '}
              {sessionInfo.sandboxOtpHint ?? '123456'}. Only masked last 4 digits are
              stored.
            </Text>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={[typography.labelMd, styles.headingTitle]}>
              12-Digit Aadhaar Number *
            </Text>
            <TextInput
              value={formatAadhaarGrouped(aadhaarInput)}
              onFocus={() => setFocusedField('aadhaar')}
              onBlur={() => setFocusedField((prev) => (prev === 'aadhaar' ? null : prev))}
              onChangeText={(text) => {
                setLocalError(null);
                setAadhaarInput(text.replace(/\D/g, '').slice(0, 12));
              }}
              keyboardType="number-pad"
              maxLength={14}
              placeholder="2345 6789 0123"
              placeholderTextColor={palette.onSurfaceVariant}
              style={[
                typography.monoMd,
                styles.textInput,
                focusedField === 'aadhaar' && styles.textInputFocused,
              ]}
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={[typography.labelMd, styles.headingTitle]}>
              DigiLocker Aadhaar OTP *
            </Text>
            <TextInput
              value={sandboxOtp}
              onFocus={() => setFocusedField('otp')}
              onBlur={() => setFocusedField((prev) => (prev === 'otp' ? null : prev))}
              onChangeText={(text) => {
                setLocalError(null);
                setSandboxOtp(text.replace(/\D/g, '').slice(0, 6));
              }}
              keyboardType="number-pad"
              maxLength={6}
              placeholder="123456"
              placeholderTextColor={palette.onSurfaceVariant}
              style={[
                typography.monoMd,
                styles.textInput,
                focusedField === 'otp' && styles.textInputFocused,
              ]}
            />
          </View>

          <ActionButton
            label="Verify Aadhaar with DigiLocker"
            variant="soft"
            icon="verified"
            loading={isVerifying}
            onPress={() => {
              void handleVerifySandboxAadhaar();
            }}
          />
        </View>
      ) : sessionInfo?.mode === 'live-oauth' ? (
        <View style={styles.sandboxPanel}>
          <Text style={[typography.bodySm, styles.mutedText]}>
            Complete Aadhaar consent in your DigiLocker browser tab, then tap below to sync
            verification.
          </Text>
          <ActionButton
            label="Check DigiLocker Verification Status"
            variant="soft"
            icon="verified"
            loading={isVerifying}
            onPress={() => {
              void handleCheckOAuthStatus();
            }}
          />
        </View>
      ) : (
        <ActionButton
          label="Connect DigiLocker & Verify Aadhaar"
          variant="secondary"
          icon="verified"
          loading={isInitiating}
          onPress={() => {
            void handleStartDigiLocker();
          }}
        />
      )}

      {displayedError ? (
        <Text style={[typography.bodySm, styles.errorText]}>{displayedError}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  sectionWrapper: {
    gap: spacing.gutterMd,
  },
  sectionDivider: {
    height: 1,
    backgroundColor: palette.outlineVariant,
    marginTop: spacing.gutterXs,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  headerTextCol: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  headingTitle: {
    color: palette.onSurface,
  },
  mutedText: {
    color: palette.onSurfaceVariant,
  },
  primaryText: {
    color: palette.primary,
  },
  verifiedCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.gutterMd,
    borderRadius: radii.lg,
    backgroundColor: palette.surfaceContainerLow,
    borderWidth: 1,
    borderColor: palette.primary,
    gap: spacing.gutterSm,
  },
  verifiedLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
    flex: 1,
    minWidth: 0,
  },
  verifiedIconCircle: {
    width: 36,
    height: 36,
    borderRadius: radii.full,
    backgroundColor: palette.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  verifiedMeta: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  changePill: {
    paddingHorizontal: spacing.gutterSm,
    paddingVertical: 5,
    borderRadius: radii.full,
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
  },
  sandboxPanel: {
    backgroundColor: palette.background,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    gap: spacing.gutterMd,
  },
  sandboxBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.gutterSm,
    backgroundColor: palette.primarySoft,
    borderRadius: radii.md,
    padding: spacing.gutterSm + 2,
  },
  sandboxBannerText: {
    flex: 1,
    color: palette.primary,
  },
  fieldGroup: {
    gap: spacing.gutterXs,
  },
  textInput: {
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.md,
    paddingHorizontal: spacing.gutterMd,
    height: 44,
    outlineWidth: 0,
    color: palette.onSurface,
  },
  textInputFocused: {
    borderColor: palette.primary,
  },
  errorText: {
    color: palette.error,
  },
});
