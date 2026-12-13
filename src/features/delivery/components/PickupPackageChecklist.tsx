import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AppIcon } from '@/components/common/AppIcon';
import { StatusBadge } from '@/components/common/StatusBadge';
import { palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { DeliveryPackageItem } from '@/types/domain';

interface PickupPackageChecklistProps {
  packages: DeliveryPackageItem[];
  onVerifyPackageCode: (packageCode: string) => void;
}

export function PickupPackageChecklist({
  packages,
  onVerifyPackageCode,
}: PickupPackageChecklistProps) {
  return (
    <View style={styles.sectionBlock}>
      <Text style={[typography.titleMd, styles.onSurfaceText]}>
        Package Verification ({packages.length})
      </Text>
      {packages.map((packageItem) => (
        <Pressable
          key={packageItem.id}
          onPress={() => {
            if (!packageItem.verified) onVerifyPackageCode(packageItem.code);
          }}
          style={[styles.packageCard, packageItem.verified && styles.packageCardVerified]}
        >
          <View
            style={[
              styles.packageIconBox,
              {
                backgroundColor: packageItem.verified
                  ? palette.primaryContainer
                  : palette.accentContainer,
              },
            ]}
          >
            <AppIcon
              name={packageItem.verified ? 'check_circle' : 'qr_code_scanner'}
              size={22}
              color={
                packageItem.verified
                  ? palette.onPrimaryContainer
                  : palette.onAccentContainer
              }
            />
          </View>
          <View style={styles.packageMetadata}>
            <View style={styles.packageCodeRow}>
              <Text style={[typography.monoMd, styles.onSurfaceText]}>{packageItem.code}</Text>
              <StatusBadge
                label={packageItem.verified ? 'Verified' : 'Scan Pending'}
                tone={packageItem.verified ? 'soft' : 'accent'}
                pill
              />
            </View>
            <Text style={[typography.bodySm, styles.mutedText]}>{packageItem.description}</Text>
          </View>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  sectionBlock: {
    gap: spacing.gutterSm,
  },
  packageCard: {
    backgroundColor: palette.surface,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterMd,
  },
  packageCardVerified: {
    borderColor: palette.primary,
  },
  packageIconBox: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  packageMetadata: {
    flex: 1,
    gap: 2,
  },
  packageCodeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
  },
  onSurfaceText: {
    color: palette.onSurface,
  },
  mutedText: {
    color: palette.onSurfaceVariant,
  },
});
