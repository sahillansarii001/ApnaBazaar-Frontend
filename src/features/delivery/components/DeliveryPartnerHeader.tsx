import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { IconCircleButton } from '@/components/buttons/IconCircleButton';
import { stitchImages } from '@/constants/stitchImages';
import { palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';

interface DeliveryPartnerHeaderProps {
  isOnline: boolean;
  onOpenRequests: () => void;
}

export function DeliveryPartnerHeader({
  isOnline,
  onOpenRequests,
}: DeliveryPartnerHeaderProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.headerContainer, { paddingTop: Math.max(insets.top, 10) }]}>
      <View style={styles.headerLeft}>
        <Image
          source={stitchImages.deliveryPartnerVikram}
          style={styles.partnerAvatar}
          contentFit="cover"
        />
        <View style={styles.partnerIdentity}>
          <Text style={[typography.bodySm, styles.subtitleText]}>Good Morning!</Text>
          <Text style={[typography.titleMd, styles.titleText]} numberOfLines={1}>
            Vikram Singh
          </Text>
        </View>
      </View>

      <View style={styles.headerRight}>
        <View
          style={[
            styles.onlineBadgePill,
            !isOnline && { backgroundColor: palette.errorContainer },
          ]}
        >
          <View
            style={[
              styles.statusDot,
              { backgroundColor: isOnline ? palette.primary : palette.error },
            ]}
          />
          <Text
            style={[
              typography.labelMd,
              { color: isOnline ? palette.primary : palette.onErrorContainer },
            ]}
          >
            {isOnline ? 'Online' : 'Offline'}
          </Text>
        </View>
        <IconCircleButton
          icon="notifications"
          onPress={onOpenRequests}
          accessibilityLabel="Notifications"
          filledSurface
          showDot
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  headerContainer: {
    backgroundColor: palette.surface,
    borderBottomWidth: 1,
    borderBottomColor: palette.outlineVariant,
    paddingHorizontal: spacing.pageMargin,
    paddingBottom: spacing.gutterMd,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterMd,
    flex: 1,
    minWidth: 0,
  },
  partnerAvatar: {
    width: 40,
    height: 40,
    borderRadius: radii.full,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
  },
  partnerIdentity: {
    flex: 1,
    minWidth: 0,
  },
  titleText: {
    color: palette.onSurface,
  },
  subtitleText: {
    color: palette.onSurfaceVariant,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
  },
  onlineBadgePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: radii.full,
    backgroundColor: palette.primarySoft,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: radii.full,
  },
});
