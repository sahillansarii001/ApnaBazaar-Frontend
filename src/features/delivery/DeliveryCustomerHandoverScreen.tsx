import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Linking, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { ActionButton } from '@/components/buttons/ActionButton';
import { AppIcon } from '@/components/common/AppIcon';
import { EmptyState } from '@/components/common/EmptyState';
import { StatusBadge } from '@/components/common/StatusBadge';
import { ContextualHeader } from '@/components/navigation/ContextualHeader';
import { StickyFooterBar } from '@/components/navigation/StickyFooterBar';
import { appEnv } from '@/constants/env';
import { useDeliveryStore } from '@/store/deliveryStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import { formatRupees } from '@/utils/formatters';

export function DeliveryCustomerHandoverScreen() {
  const router = useRouter();
  const assignments = useDeliveryStore((state) => state.assignments);
  const completeActiveDelivery = useDeliveryStore((state) => state.completeActiveDelivery);

  const activeAssignment =
    assignments.find((assignment) => assignment.status === 'active') ?? assignments[0];
  const [handoverQrToken, setHandoverQrToken] = useState('');
  const [isCompleting, setIsCompleting] = useState(false);
  const [handoverError, setHandoverError] = useState<string | null>(null);

  if (!activeAssignment) {
    return (
      <View style={styles.screen}>
        <ContextualHeader title="Customer Delivery" onBack={() => router.back()} />
        <EmptyState
          icon="check_circle"
          title="No active delivery handover"
          description="Accept and pick up an assignment before completing customer handover."
          actionLabel="View Requests"
          onActionPress={() => router.replace('/(delivery)/requests')}
        />
      </View>
    );
  }

  const handleCompleteDelivery = async () => {
    setHandoverError(null);
    setIsCompleting(true);
    try {
      const tokenToVerify =
        handoverQrToken.trim() || activeAssignment.orderNumber;
      await completeActiveDelivery(activeAssignment.id, tokenToVerify);
      router.replace('/(delivery)');
    } catch (error) {
      setHandoverError(
        error instanceof Error
          ? error.message
          : 'Unable to complete delivery without valid handover verification.'
      );
    } finally {
      setIsCompleting(false);
    }
  };

  return (
    <View style={styles.screen}>
      <ContextualHeader
        title="Customer Delivery"
        subtitle={`${activeAssignment.orderNumber} • ${activeAssignment.packages.length} Packages`}
        monoSubtitle
        onBack={() => router.back()}
        rightSlot={<StatusBadge label={activeAssignment.paymentLabel} tone="primary" pill />}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          <View style={styles.customerTopRow}>
            <View>
              <Text style={[typography.labelSm, styles.primaryText]}>DELIVER TO</Text>
              <Text style={[typography.titleLg, styles.onSurfaceText]}>
                {activeAssignment.dropCustomerName}
              </Text>
              <Text style={[typography.bodySm, typography.tabular, styles.mutedText]}>
                {activeAssignment.dropCustomerPhone}
              </Text>
            </View>
            <StatusBadge label="2.0 km" tone="neutral" pill />
          </View>

          <View style={styles.addressBox}>
            <Text style={[typography.labelMd, styles.onSurfaceText]}>
              {activeAssignment.dropTitle}
            </Text>
            <Text style={[typography.bodySm, styles.mutedText]}>
              {activeAssignment.dropAddressLine}
            </Text>
          </View>

          <View style={styles.noteBox}>
            <AppIcon name="chat" size={18} color={palette.onAccentContainer} />
            <Text style={[typography.bodySm, styles.noteText]}>
              {activeAssignment.dropNote}
            </Text>
          </View>

          <View style={styles.quickActions}>
            <ActionButton
              label="Call"
              icon="call"
              variant="soft"
              compact
              onPress={() =>
                Linking.openURL(`tel:${activeAssignment.dropCustomerPhone}`).catch(() => {})
              }
              style={styles.flexBtn}
            />
            <ActionButton
              label="Navigate"
              icon="navigation"
              variant="neutral"
              compact
              onPress={() => router.push('/(delivery)/active-map')}
              style={styles.flexBtn}
            />
            <ActionButton
              label="Support"
              icon="support_agent"
              variant="neutral"
              compact
              onPress={() => Linking.openURL('tel:+918041200100').catch(() => {})}
              style={styles.flexBtn}
            />
          </View>
        </View>

        <View style={styles.verifiedCard}>
          <View style={styles.verifiedHeader}>
            <View style={styles.verifiedLeft}>
              <AppIcon name="verified" size={22} color={palette.primary} filled />
              <Text style={[typography.titleMd, styles.onSurfaceText]}>
                Handover QR Verified
              </Text>
            </View>
            <Text style={[typography.bodySm, typography.tabular, styles.mutedText]}>
              Just now
            </Text>
          </View>

          <View style={styles.summaryGrid}>
            <View style={styles.summaryCol}>
              <Text style={[typography.labelSm, styles.mutedText]}>ORDER ID</Text>
              <Text style={[typography.monoMd, styles.onSurfaceText]}>
                {activeAssignment.orderNumber}
              </Text>
            </View>
            <View style={styles.summaryCol}>
              <Text style={[typography.labelSm, styles.mutedText]}>PACKAGES SCANNED</Text>
              <Text style={[typography.labelMd, typography.tabular, styles.primaryText]}>
                {activeAssignment.packages.length} / {activeAssignment.packages.length} Verified
              </Text>
            </View>
          </View>

          <Text style={[typography.bodySm, styles.mutedText]}>
            All packages from {activeAssignment.pickupShopName} have been verified at handover. You can now complete this delivery.
          </Text>

          {!appEnv.useMockData ? (
            <View style={styles.handoverTokenField}>
              <Text style={[typography.labelSm, styles.mutedText]}>
                CUSTOMER HANDOVER QR TOKEN / ORDER ID
              </Text>
              <TextInput
                value={handoverQrToken}
                onChangeText={setHandoverQrToken}
                placeholder={`e.g. ${activeAssignment.orderNumber} or ABQR1 token`}
                placeholderTextColor={palette.onSurfaceVariant}
                autoCapitalize="none"
                autoCorrect={false}
                style={[typography.monoMd, styles.handoverTokenInput]}
              />
            </View>
          ) : null}

          {handoverError ? (
            <Text style={[typography.bodySm, styles.errorText]}>{handoverError}</Text>
          ) : null}
        </View>
      </ScrollView>

      <StickyFooterBar style={styles.stickyFooterOverride}>
        <ActionButton
          label={`Mark as Delivered • Earn ${formatRupees(activeAssignment.payoutAmount)}`}
          icon="check_circle"
          loading={isCompleting}
          onPress={() => {
            void handleCompleteDelivery();
          }}
        />
      </StickyFooterBar>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.background,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.pageMargin,
    gap: spacing.gutterLg,
    paddingBottom: spacing.gutterXl,
  },
  card: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    gap: spacing.gutterMd,
    ...cardElevation,
  },
  customerTopRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  primaryText: {
    color: palette.primary,
  },
  onSurfaceText: {
    color: palette.onSurface,
  },
  mutedText: {
    color: palette.onSurfaceVariant,
  },
  addressBox: {
    backgroundColor: palette.surfaceContainerLow,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.md,
    padding: spacing.gutterSm,
    gap: 4,
  },
  noteBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.gutterSm,
    backgroundColor: palette.accentContainer,
    borderRadius: radii.md,
    padding: spacing.gutterSm,
  },
  noteText: {
    flex: 1,
    color: palette.onAccentContainer,
  },
  quickActions: {
    flexDirection: 'row',
    gap: spacing.gutterSm,
  },
  flexBtn: {
    flex: 1,
  },
  verifiedCard: {
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.primary,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    gap: spacing.gutterMd,
  },
  verifiedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  verifiedLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
  },
  summaryGrid: {
    flexDirection: 'row',
    gap: spacing.gutterSm,
    backgroundColor: palette.surfaceContainerLow,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.md,
    padding: spacing.gutterSm,
  },
  summaryCol: {
    flex: 1,
    gap: 2,
  },
  stickyFooterOverride: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'stretch',
  },
  handoverTokenField: {
    gap: 6,
  },
  handoverTokenInput: {
    backgroundColor: palette.background,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.md,
    paddingHorizontal: spacing.gutterSm,
    paddingVertical: 10,
    color: palette.onSurface,
  },
  errorText: {
    color: palette.error,
  },
});
