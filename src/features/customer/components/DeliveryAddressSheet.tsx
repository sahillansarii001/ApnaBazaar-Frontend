import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { ActionButton } from '@/components/buttons/ActionButton';
import { AppIcon } from '@/components/common/AppIcon';
import { StatusBadge } from '@/components/common/StatusBadge';
import {
  type AddressDraftErrors,
  type AddressFormDraft,
  DeliveryAddressFields,
  EMPTY_ADDRESS_DRAFT,
  buildAddressPayload,
  validateAddressDraft,
} from '@/components/forms/DeliveryAddressFields';
import { BottomSheetModal } from '@/components/modals/BottomSheetModal';
import { useSessionStore } from '@/store/sessionStore';
import { palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { CustomerSavedAddress } from '@/types/domain';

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
  initialMode?: 'list' | 'add';
  requireAddressPrompt?: boolean;
  onSelectAddress: (buildingName: string, flatDetail: string) => void;
  onAddressConfirmed?: () => void;
  onClose: () => void;
}

export function DeliveryAddressSheet({
  visible,
  selectedBuildingName,
  initialMode = 'list',
  requireAddressPrompt = false,
  onSelectAddress,
  onAddressConfirmed,
  onClose,
}: DeliveryAddressSheetProps) {
  const session = useSessionStore((state) => state.session);
  const savedAddresses = useSessionStore((state) => state.savedAddresses);
  const loadSavedAddresses = useSessionStore((state) => state.loadSavedAddresses);
  const saveCustomerAddress = useSessionStore((state) => state.saveCustomerAddress);
  const selectSavedAddress = useSessionStore((state) => state.selectSavedAddress);

  const [userRequestedMode, setUserRequestedMode] = useState<'list' | 'add' | null>(null);
  const [addressDraft, setAddressDraft] = useState<AddressFormDraft>(EMPTY_ADDRESS_DRAFT);
  const [addressErrors, setAddressErrors] = useState<AddressDraftErrors>({});
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    if (!visible || session?.role !== 'customer') return;
    void loadSavedAddresses();
  }, [visible, session?.role, loadSavedAddresses]);

  const sheetMode =
    userRequestedMode ??
    (initialMode === 'add' || (session?.role === 'customer' && savedAddresses.length === 0)
      ? 'add'
      : 'list');

  const handleDismissSheet = () => {
    setUserRequestedMode(null);
    setSaveError(null);
    setAddressErrors({});
    onClose();
  };

  const handleChooseSavedAddress = async (address: CustomerSavedAddress) => {
    await selectSavedAddress(address);
    onSelectAddress(
      address.buildingName,
      `${address.flatNumber}, ${address.area}, ${address.city}`
    );
    setUserRequestedMode(null);
    onAddressConfirmed?.();
    onClose();
  };

  const handleSaveNewAddress = async () => {
    const validationErrors = validateAddressDraft(addressDraft);
    setAddressErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSaveError(null);
    setIsSaving(true);
    try {
      const payload = buildAddressPayload(addressDraft);
      const saved = await saveCustomerAddress(payload);
      const flatDetail = `${payload.flatNumber}, ${payload.area}, ${payload.city}`;
      onSelectAddress(saved?.buildingName ?? payload.buildingName, flatDetail);
      setAddressDraft(EMPTY_ADDRESS_DRAFT);
      setUserRequestedMode(null);
      onAddressConfirmed?.();
      onClose();
    } catch (error) {
      setSaveError(
        error instanceof Error ? error.message : 'Unable to save delivery address.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const hasCustomerAddresses =
    session?.role === 'customer' && savedAddresses.length > 0;

  return (
    <BottomSheetModal
      visible={visible}
      title={sheetMode === 'add' ? 'Add Delivery Address' : 'Delivery Address'}
      subtitle={
        requireAddressPrompt
          ? 'Add or pick a delivery address before placing your order'
          : sheetMode === 'add'
            ? 'Save as Home, Work, Hotel, or custom label'
            : 'Select a saved address or add a new location'
      }
      onClose={handleDismissSheet}
    >
      {sheetMode === 'add' ? (
        <View style={styles.formWrapper}>
          {hasCustomerAddresses || session?.role !== 'customer' ? (
            <Pressable
              onPress={() => {
                setSaveError(null);
                setUserRequestedMode('list');
              }}
              style={styles.backToListRow}
            >
              <AppIcon name="arrow_back" size={16} color={palette.primary} />
              <Text style={[typography.labelMd, styles.primaryText]}>
                Back to saved addresses
              </Text>
            </Pressable>
          ) : null}

          <DeliveryAddressFields
            value={addressDraft}
            errors={addressErrors}
            onChange={(nextDraft) => {
              setAddressDraft(nextDraft);
              setAddressErrors({});
            }}
          />

          {saveError ? (
            <Text style={[typography.bodySm, styles.errorText]}>{saveError}</Text>
          ) : null}

          <ActionButton
            label={requireAddressPrompt ? 'Save & Continue to Payment' : 'Save Delivery Address'}
            icon="check_circle"
            loading={isSaving}
            onPress={() => {
              void handleSaveNewAddress();
            }}
          />
        </View>
      ) : (
        <View style={styles.listWrapper}>
          {hasCustomerAddresses
            ? savedAddresses.map((savedAddress, index) => {
                const hasDefaultFlag = savedAddresses.some((entry) => entry.isDefault);
                const isCurrentAddress = hasDefaultFlag
                  ? savedAddress.isDefault
                  : index === 0;
                return (
                  <Pressable
                    key={savedAddress._id}
                    onPress={() => {
                      void handleChooseSavedAddress(savedAddress);
                    }}
                    style={[styles.addressRow, isCurrentAddress && styles.addressRowActive]}
                  >
                    <View style={styles.addressDetails}>
                      <View style={styles.addressLabelRow}>
                        <StatusBadge label={savedAddress.label} tone="soft" pill />
                        <Text
                          style={[typography.labelLg, styles.onSurfaceText]}
                          numberOfLines={1}
                        >
                          {savedAddress.buildingName}
                        </Text>
                      </View>
                      <Text style={[typography.bodySm, styles.mutedText]}>
                        {savedAddress.flatNumber}, {savedAddress.street}, {savedAddress.area},{' '}
                        {savedAddress.city} {savedAddress.pinCode}
                      </Text>
                    </View>
                    {isCurrentAddress ? <StatusBadge label="Selected" tone="primary" /> : null}
                  </Pressable>
                );
              })
            : SAVED_COMMUNITY_ADDRESSES.map((savedAddress) => {
                const isCurrentAddress =
                  savedAddress.buildingName === selectedBuildingName;
                return (
                  <Pressable
                    key={savedAddress.buildingName}
                    onPress={() => {
                      onSelectAddress(savedAddress.buildingName, savedAddress.flatDetail);
                      onAddressConfirmed?.();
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

          <ActionButton
            label="Add New Delivery Address"
            variant="soft"
            icon="my_location"
            onPress={() => setUserRequestedMode('add')}
          />
        </View>
      )}
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  listWrapper: {
    gap: spacing.gutterSm,
  },
  formWrapper: {
    gap: spacing.gutterMd,
  },
  backToListRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    paddingVertical: 2,
  },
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
    minWidth: 0,
    gap: 4,
  },
  addressLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
  },
  onSurfaceText: {
    color: palette.onSurface,
    flexShrink: 1,
  },
  mutedText: {
    color: palette.onSurfaceVariant,
  },
  primaryText: {
    color: palette.primary,
  },
  errorText: {
    color: palette.error,
  },
});
