import { Image } from 'expo-image';
import { ActivityIndicator, Platform, Pressable, Share, StyleSheet, Text, View } from 'react-native';
import { ActionButton } from '@/components/buttons/ActionButton';
import { AppIcon } from '@/components/common/AppIcon';
import { StatusBadge } from '@/components/common/StatusBadge';
import { BottomSheetModal } from '@/components/modals/BottomSheetModal';
import { palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';

interface PackageQrSheetModalProps {
  visible: boolean;
  title: string;
  subtitle?: string;
  packageCode?: string;
  qrDataUrl?: string;
  qrToken?: string;
  expiresAt?: string;
  isLoading?: boolean;
  errorMessage?: string | null;
  onRefresh?: () => void;
  onClose: () => void;
}

/** Shared QR display sheet for vendor pickup verification stickers and customer handover QRs. */
export function PackageQrSheetModal({
  visible,
  title,
  subtitle,
  packageCode,
  qrDataUrl,
  qrToken,
  expiresAt,
  isLoading = false,
  errorMessage = null,
  onRefresh,
  onClose,
}: PackageQrSheetModalProps) {
  const handleShareToken = async () => {
    if (!qrToken) return;
    if (Platform.OS === 'web' && typeof navigator !== 'undefined' && navigator.clipboard) {
      await navigator.clipboard.writeText(qrToken).catch(() => {});
      return;
    }
    await Share.share({
      message: packageCode ? `${packageCode}: ${qrToken}` : qrToken,
    }).catch(() => {});
  };

  return (
    <BottomSheetModal
      visible={visible}
      title={title}
      subtitle={subtitle}
      onClose={onClose}
    >
      <View style={styles.container}>
        {isLoading ? (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color={palette.primary} />
            <Text style={[typography.bodySm, styles.mutedText]}>
              Generating signed QR code...
            </Text>
          </View>
        ) : errorMessage ? (
          <View style={styles.errorBox}>
            <AppIcon name="error_outline" size={22} color={palette.error} />
            <Text style={[typography.bodySm, styles.errorText]}>{errorMessage}</Text>
          </View>
        ) : (
          <>
            {packageCode ? (
              <StatusBadge label={`Package: ${packageCode}`} tone="soft" pill />
            ) : null}

            {qrDataUrl ? (
              <View style={styles.qrFrame}>
                <Image
                  source={{ uri: qrDataUrl }}
                  style={styles.qrImage}
                  contentFit="contain"
                />
              </View>
            ) : null}

            {qrToken ? (
              <View style={styles.tokenCard}>
                <Text style={[typography.labelSm, styles.mutedText]}>
                  VERIFICATION CODE / TOKEN
                </Text>
                <Text selectable style={[typography.monoMd, styles.tokenText]}>
                  {qrToken}
                </Text>
              </View>
            ) : null}

            {expiresAt ? (
              <Text style={[typography.bodySm, styles.mutedText]}>
                Valid until {new Date(expiresAt).toLocaleTimeString('en-IN', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </Text>
            ) : null}
          </>
        )}

        <View style={styles.actionsRow}>
          {qrToken ? (
            <ActionButton
              label={Platform.OS === 'web' ? 'Copy Token' : 'Share Code'}
              variant="soft"
              icon="content_copy"
              compact
              onPress={() => {
                void handleShareToken();
              }}
              style={styles.flexAction}
            />
          ) : null}
          {onRefresh ? (
            <Pressable onPress={onRefresh} style={styles.refreshBtn}>
              <AppIcon name="refresh" size={18} color={palette.primary} />
              <Text style={[typography.labelMd, styles.primaryText]}>Refresh QR</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: spacing.gutterMd,
  },
  loadingBox: {
    paddingVertical: 32,
    alignItems: 'center',
    gap: spacing.gutterSm,
  },
  errorBox: {
    width: '100%',
    backgroundColor: palette.errorContainer,
    borderRadius: radii.md,
    padding: spacing.gutterMd,
    alignItems: 'center',
    gap: spacing.gutterXs,
  },
  errorText: {
    color: palette.onErrorContainer,
    textAlign: 'center',
  },
  qrFrame: {
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
  },
  qrImage: {
    width: 196,
    height: 196,
  },
  tokenCard: {
    width: '100%',
    backgroundColor: palette.surfaceContainerLow,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.md,
    padding: spacing.gutterMd,
    gap: 4,
  },
  tokenText: {
    color: palette.onSurface,
  },
  mutedText: {
    color: palette.onSurfaceVariant,
  },
  primaryText: {
    color: palette.primary,
  },
  actionsRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.gutterSm,
  },
  flexAction: {
    flex: 1,
  },
  refreshBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: radii.md,
    backgroundColor: palette.primarySoft,
  },
});

