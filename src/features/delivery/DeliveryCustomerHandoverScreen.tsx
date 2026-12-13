import { useRouter } from 'expo-router';
import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ActionButton } from '@/components/ActionButton';
import { AppIcon } from '@/components/AppIcon';
import { ContextualHeader } from '@/components/ScreenHeader';
import { StatusBadge } from '@/components/StatusBadge';
import { useDeliveryStore } from '@/store/deliveryStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import { formatRupees } from '@/utils/formatters';

export function DeliveryCustomerHandoverScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const assignments = useDeliveryStore((state) => state.assignments);
  const completeActiveDelivery = useDeliveryStore((state) => state.completeActiveDelivery);

  const activeJob = assignments.find((job) => job.status === 'active') ?? assignments[0];

  const handleComplete = () => {
    completeActiveDelivery(activeJob.id);
    router.replace('/(delivery)');
  };

  return (
    <View style={styles.screen}>
      <ContextualHeader
        title="Customer Delivery"
        subtitle={`${activeJob.orderNumber} • ${activeJob.packages.length} Packages`}
        monoSubtitle
        onBack={() => router.back()}
        rightSlot={<StatusBadge label={activeJob.paymentLabel} tone="primary" pill />}
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Customer Address & Contact Card */}
        <View style={styles.card}>
          <View style={styles.customerTopRow}>
            <View>
              <Text style={[typography.labelSm, styles.primaryText]}>DELIVER TO</Text>
              <Text style={[typography.titleLg, styles.onSurfaceText]}>
                {activeJob.dropCustomerName}
              </Text>
              <Text style={[typography.bodySm, typography.tabular, styles.mutedText]}>
                {activeJob.dropCustomerPhone}
              </Text>
            </View>
            <StatusBadge label="2.0 km" tone="neutral" pill />
          </View>

          <View style={styles.addressBox}>
            <Text style={[typography.labelMd, styles.onSurfaceText]}>
              {activeJob.dropTitle}
            </Text>
            <Text style={[typography.bodySm, styles.mutedText]}>
              {activeJob.dropAddressLine}
            </Text>
          </View>

          <View style={styles.noteBox}>
            <AppIcon name="chat" size={18} color={palette.onAccentContainer} />
            <Text style={[typography.bodySm, styles.noteText]}>{activeJob.dropNote}</Text>
          </View>

          <View style={styles.quickActions}>
            <ActionButton
              label="Call"
              icon="call"
              variant="soft"
              compact
              onPress={() => Linking.openURL(`tel:${activeJob.dropCustomerPhone}`).catch(() => {})}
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

        {/* Handover QR Verification Result */}
        <View style={styles.verifiedCard}>
          <View style={styles.verifiedHeader}>
            <View style={styles.verifiedLeft}>
              <AppIcon name="verified" size={22} color={palette.primary} filled />
              <Text style={[typography.titleMd, styles.onSurfaceText]}>
                Handover QR Verified
              </Text>
            </View>
            <Text style={[typography.bodySm, typography.tabular, styles.mutedText]}>
              10:34 AM
            </Text>
          </View>

          <View style={styles.summaryGrid}>
            <View style={styles.summaryCol}>
              <Text style={[typography.labelSm, styles.mutedText]}>ORDER ID</Text>
              <Text style={[typography.monoMd, styles.onSurfaceText]}>
                {activeJob.orderNumber}
              </Text>
            </View>
            <View style={styles.summaryCol}>
              <Text style={[typography.labelSm, styles.mutedText]}>PACKAGES SCANNED</Text>
              <Text style={[typography.labelMd, typography.tabular, styles.primaryText]}>
                {activeJob.packages.length} / {activeJob.packages.length} Verified
              </Text>
            </View>
          </View>

          <Text style={[typography.bodySm, styles.mutedText]}>
            Both packages from {activeJob.pickupShopName} have been verified at handover. You can now complete this delivery.
          </Text>
        </View>
      </ScrollView>

      {/* Sticky Bottom Action Bar */}
      <View
        style={[
          styles.stickyFooter,
          { paddingBottom: Math.max(insets.bottom, spacing.gutterMd) },
        ]}
      >
        <ActionButton
          label={`Mark as Delivered • Earn ${formatRupees(activeJob.payoutAmount)}`}
          icon="check_circle"
          onPress={handleComplete}
        />
      </View>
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
  stickyFooter: {
    backgroundColor: palette.surface,
    borderTopWidth: 1,
    borderTopColor: palette.outlineVariant,
    paddingHorizontal: spacing.pageMargin,
    paddingTop: spacing.gutterMd,
  },
});
