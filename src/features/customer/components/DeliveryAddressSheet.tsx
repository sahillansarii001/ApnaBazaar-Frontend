import { Pressable, StyleSheet, Text, View } from 'react-native';
import { StatusBadge } from '@/components/common/StatusBadge';
import { BottomSheetModal } from '@/components/modals/BottomSheetModal';
import { palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';

export interface SavedCommunityAddress {
  buildingName: string;
  flatDetail: string;
}

export const SAVED_COMMUNITY_ADDRESSES: SavedCommunityAddress[] = [
  { buildingName: 'Green Park Residency', flatDetail: 'Flat 402, Indiranagar, Bengaluru' },
  { buildingName: 'Green Heights Society', flatDetail: 'Flat 101, 100 Feet Road, Indiranagar' },
];

interface DeliveryAddressSheetProps {
  visible: boolean;
  selectedBuildingName: string;
  onSelectAddress: (buildingName: string, flatDetail: string) => void;
  onClose: () => void;
}

export function DeliveryAddressSheet({
  visible,
  selectedBuildingName,
  onSelectAddress,
  onClose,
}: DeliveryAddressSheetProps) {
  return (
    <BottomSheetModal
      visible={visible}
      title="Delivery Address"
      subtitle="Select your apartment community for group deals"
      onClose={onClose}
    >
      {SAVED_COMMUNITY_ADDRESSES.map((savedAddress) => {
        const isCurrentAddress = savedAddress.buildingName === selectedBuildingName;
        return (
          <Pressable
            key={savedAddress.buildingName}
            onPress={() => {
              onSelectAddress(savedAddress.buildingName, savedAddress.flatDetail);
              onClose();
            }}
            style={[styles.addressRow, isCurrentAddress && styles.addressRowActive]}
          >
            <View style={styles.addressDetails}>
              <Text style={[typography.labelLg, styles.onSurfaceText]}>
                {savedAddress.buildingName}
              </Text>
              <Text style={[typography.bodySm, styles.mutedText]}>
                {savedAddress.flatDetail}
              </Text>
            </View>
            {isCurrentAddress ? <StatusBadge label="Selected" tone="soft" /> : null}
          </Pressable>
        );
      })}
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.gutterMd,
    borderRadius: radii.lg,
    backgroundColor: palette.background,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    gap: spacing.gutterSm,
  },
  addressRowActive: {
    borderColor: palette.primary,
    backgroundColor: palette.surfaceContainerLow,
  },
  addressDetails: {
    flex: 1,
  },
  onSurfaceText: {
    color: palette.onSurface,
  },
  mutedText: {
    color: palette.onSurfaceVariant,
  },
});
