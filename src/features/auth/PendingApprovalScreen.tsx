import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ActionButton } from '@/components/buttons/ActionButton';
import { AppIcon } from '@/components/common/AppIcon';
import { BrandLockup } from '@/components/common/BrandLockup';
import { StatusBadge } from '@/components/common/StatusBadge';
import { isPartnerApprovalPending, resolvePostAuthRoute } from '@/constants/roleRoutes';
import { useSessionStore } from '@/store/sessionStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import { RefreshableScrollView } from '@/components/common/RefreshableScrollView';
import { useWorkspaceRefresh } from '@/hooks/useWorkspaceRefresh';

export function PendingApprovalScreen() {
  const { refreshing, onRefresh, isLoading } = useWorkspaceRefresh();

  const insets = useSafeAreaInsets();
  const router = useRouter();
  const session = useSessionStore((state) => state.session);
  const refreshSession = useSessionStore((state) => state.refreshSession);
  const signOut = useSessionStore((state) => state.signOut);

  const [isChecking, setIsChecking] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);

  useEffect(() => {
    if (!session) {
      router.replace('/(auth)/role-portal');
      return;
    }
    if (!isPartnerApprovalPending(session)) {
      router.replace(resolvePostAuthRoute(session));
    }
  }, [session, router]);

  if (!session || !isPartnerApprovalPending(session)) {
    return null;
  }

  const isVendor = session.role === 'vendor';
  const approvalStatus = session.approvalStatus ?? 'PENDING';

  const statusConfig =
    approvalStatus === 'REJECTED'
      ? {
          badgeLabel: 'Application Rejected',
          badgeTone: 'error' as const,
          icon: 'cancel',
          iconColor: palette.error,
          iconBg: palette.errorContainer,
          headline: 'Application Not Approved',
          description: isVendor
            ? 'Your vendor shop application was not approved by Super Admin. Please contact Apna बाजार support for details.'
            : 'Your delivery partner application was not approved by Super Admin. Please contact Apna बाजार support for details.',
        }
      : approvalStatus === 'DOCS_REQUESTED'
        ? {
            badgeLabel: 'Review Update Needed',
            badgeTone: 'accent' as const,
            icon: 'description',
            iconColor: palette.accent,
            iconBg: palette.accentContainer,
            headline: 'Additional Review Needed',
            description:
              'Super Admin requested clarification on your verification details. Your workspace remains locked until approval completes.',
          }
        : {
            badgeLabel: 'Pending Super Admin Approval',
            badgeTone: 'soft' as const,
            icon: 'hourglass_top',
            iconColor: palette.primary,
            iconBg: palette.primarySoft,
            headline: 'Account Under Review',
            description: isVendor
              ? 'Your vendor shop registration has been submitted. You can access your Vendor Dashboard once Super Admin approves your shop.'
              : 'Your delivery partner registration and Aadhaar eKYC have been submitted. You can access delivery assignments once Super Admin approves your profile.',
          };

  const handleCheckApprovalStatus = async () => {
    setStatusError(null);
    setStatusMessage(null);
    setIsChecking(true);
    try {
      const latestSession = await refreshSession();
      if (latestSession && !isPartnerApprovalPending(latestSession)) {
        router.replace(resolvePostAuthRoute(latestSession));
        return;
      }
      if (latestSession?.approvalStatus === 'REJECTED') {
        setStatusError('Your application status is Rejected by Super Admin.');
      } else {
        setStatusMessage(
          'Still pending Super Admin review. Please check again shortly.'
        );
      }
    } catch (error) {
      setStatusError(
        error instanceof Error ? error.message : 'Unable to check approval status.'
      );
    } finally {
      setIsChecking(false);
    }
  };


  return (
    <RefreshableScrollView refreshing={refreshing} onRefresh={onRefresh} isLoading={isLoading}
      style={styles.screen}
      contentContainerStyle={[
        styles.content,
        {
          paddingTop: Math.max(insets.top + 16, 28),
          paddingBottom: Math.max(insets.bottom + 24, 32),
        },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.brandHeader}>
        <BrandLockup size="compact" />
        <StatusBadge
          label={isVendor ? 'Vendor Account' : 'Delivery Partner'}
          tone="neutral"
          pill
        />
      </View>

      <View style={styles.card}>
        <View style={styles.statusHeader}>
          <View
            style={[styles.statusIconCircle, { backgroundColor: statusConfig.iconBg }]}
          >
            <AppIcon
              name={statusConfig.icon}
              size={28}
              color={statusConfig.iconColor}
            />
          </View>
          <StatusBadge label={statusConfig.badgeLabel} tone={statusConfig.badgeTone} pill />
        </View>

        <View style={styles.titleBlock}>
          <Text style={[typography.headlineMd, styles.titleText]}>
            {statusConfig.headline}
          </Text>
          <Text style={[typography.bodyMd, styles.mutedText]}>
            {statusConfig.description}
          </Text>
        </View>

        <View style={styles.summaryBox}>
          <View style={styles.summaryRow}>
            <Text style={[typography.bodySm, styles.mutedText]}>Applicant</Text>
            <Text style={[typography.labelMd, styles.titleText]} numberOfLines={1}>
              {session.fullName}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={[typography.bodySm, styles.mutedText]}>
              {isVendor ? 'Shop / Address' : 'Assigned Zone'}
            </Text>
            <Text style={[typography.labelMd, styles.titleText]} numberOfLines={2}>
              {session.buildingName}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={[typography.bodySm, styles.mutedText]}>Phone</Text>
            <Text style={[typography.monoMd, styles.titleText]}>{session.phone}</Text>
          </View>
          {session.email ? (
            <View style={styles.summaryRow}>
              <Text style={[typography.bodySm, styles.mutedText]}>Email</Text>
              <Text style={[typography.bodySm, styles.titleText]} numberOfLines={1}>
                {session.email}
              </Text>
            </View>
          ) : null}
        </View>

        {statusMessage ? (
          <View style={styles.infoBanner}>
            <AppIcon name="info" size={16} color={palette.primary} />
            <Text style={[typography.bodySm, styles.infoBannerText]}>{statusMessage}</Text>
          </View>
        ) : null}

        {statusError ? (
          <View style={styles.errorBanner}>
            <Text style={[typography.bodySm, styles.errorBannerText]}>{statusError}</Text>
          </View>
        ) : null}

        <ActionButton
          label="Check Approval Status"
          icon="refresh"
          loading={isChecking}
          onPress={() => {
            void handleCheckApprovalStatus();
          }}
        />

        <ActionButton
          label="Log Out"
          variant="danger"
          icon="logout"
          onPress={() => {
            signOut();
            router.replace('/(auth)/role-portal');
          }}
        />
      </View>
    </RefreshableScrollView>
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
  brandHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  card: {
    backgroundColor: palette.surface,
    borderRadius: radii.xl,
    padding: spacing.gutterLg,
    gap: spacing.gutterLg,
    ...cardElevation,
  },
  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  statusIconCircle: {
    width: 56,
    height: 56,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleBlock: {
    gap: 6,
  },
  titleText: {
    color: palette.onSurface,
  },
  mutedText: {
    color: palette.onSurfaceVariant,
  },
  summaryBox: {
    backgroundColor: palette.surfaceContainerLow,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    gap: spacing.gutterSm,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: spacing.gutterMd,
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
    backgroundColor: palette.primarySoft,
    borderRadius: radii.md,
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: spacing.gutterSm,
  },
  infoBannerText: {
    flex: 1,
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
});
