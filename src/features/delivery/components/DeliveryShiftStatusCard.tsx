import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AppIcon } from '@/components/common/AppIcon';
import { palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';

interface DeliveryShiftStatusCardProps {
  isOnline: boolean;
  partnerZone: string;
  onToggleOnline: () => void;
}

export function DeliveryShiftStatusCard({
  isOnline,
  partnerZone,
  onToggleOnline,
}: DeliveryShiftStatusCardProps) {
  return (
    <View style={[styles.dutyCard, !isOnline && { backgroundColor: palette.onSurface }]}>
      <View style={styles.dutyCopy}>
        <Text style={[typography.labelSm, styles.dutyZoneLabel]}>
          {partnerZone.toUpperCase()}
        </Text>
        <Text style={[typography.titleLg, styles.dutyTitleText]}>
          {isOnline ? 'You are Online' : 'You are Offline'}
        </Text>
        <Text style={[typography.bodySm, styles.dutySubtitleText]}>
          {isOnline
            ? 'Receiving nearby shop orders'
            : 'Go online to accept nearby deliveries'}
        </Text>
      </View>
      <Pressable onPress={onToggleOnline} style={styles.dutyToggleButton}>
        <AppIcon name="power_settings_new" size={18} color={palette.primary} />
        <Text style={[typography.labelMd, styles.primaryText]}>
          {isOnline ? 'Go Offline' : 'Go Online'}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  primaryText: {
    color: palette.primary,
  },
  dutyCard: {
    backgroundColor: palette.primary,
    borderRadius: radii.xl,
    padding: spacing.gutterLg,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterMd,
  },
  dutyCopy: {
    flex: 1,
  },
  dutyZoneLabel: {
    color: palette.primaryContainer,
    letterSpacing: 0.6,
  },
  dutyTitleText: {
    color: palette.onPrimary,
    marginTop: 2,
  },
  dutySubtitleText: {
    color: palette.primaryContainer,
    marginTop: 2,
  },
  dutyToggleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: 10,
    borderRadius: radii.md,
    backgroundColor: palette.surface,
  },
});
