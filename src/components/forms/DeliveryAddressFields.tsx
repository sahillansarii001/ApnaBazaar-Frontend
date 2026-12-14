import { type Dispatch, type SetStateAction, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { AppIcon } from '@/components/common/AppIcon';
import { customerService } from '@/services/customerService';
import type { CreateCustomerAddressRequest } from '@/types/api';
import type { SavedAddressLabelPreset } from '@/types/domain';
import { palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import { getCurrentDeviceCoordinates } from '@/utils/deviceLocation';

export interface AddressFormDraft {
  labelPreset: SavedAddressLabelPreset;
  customLabel: string;
  flatNumber: string;
  buildingName: string;
  street: string;
  area: string;
  city: string;
  state: string;
  pinCode: string;
  deliveryInstructions: string;
  latitude?: number;
  longitude?: number;
}

export type AddressDraftErrors = Partial<
  Record<
    | 'customLabel'
    | 'flatNumber'
    | 'buildingName'
    | 'street'
    | 'area'
    | 'city'
    | 'state'
    | 'pinCode',
    string
  >
>;

export const EMPTY_ADDRESS_DRAFT: AddressFormDraft = {
  labelPreset: 'Home',
  customLabel: '',
  flatNumber: '',
  buildingName: '',
  street: '',
  area: '',
  city: '',
  state: '',
  pinCode: '',
  deliveryInstructions: '',
};

const ADDRESS_TAG_OPTIONS: {
  id: SavedAddressLabelPreset;
  label: string;
  icon: string;
}[] = [
  { id: 'Home', label: 'Home', icon: 'home' },
  { id: 'Work', label: 'Work', icon: 'work' },
  { id: 'Hotel', label: 'Hotel', icon: 'hotel' },
  { id: 'Other', label: 'Other', icon: 'edit' },
];

export function validateAddressDraft(
  draft: AddressFormDraft,
  options?: { requireTag?: boolean; requireFlat?: boolean; requireBuilding?: boolean }
): AddressDraftErrors {
  const nextErrors: AddressDraftErrors = {};
  const shouldCheckTag = options?.requireTag ?? true;
  const shouldCheckFlat = options?.requireFlat ?? true;
  const shouldCheckBuilding = options?.requireBuilding ?? true;

  if (shouldCheckTag && draft.labelPreset === 'Other' && draft.customLabel.trim().length < 2) {
    nextErrors.customLabel = 'Enter a name for this address (e.g. Hostel, Parents)';
  }
  if (shouldCheckFlat && !draft.flatNumber.trim()) {
    nextErrors.flatNumber = 'Enter flat, house, or room number';
  }
  if (shouldCheckBuilding && draft.buildingName.trim().length < 2) {
    nextErrors.buildingName = 'Enter apartment, office, or hotel name';
  }
  if (draft.street.trim().length < 2) {
    nextErrors.street = 'Enter street or road name';
  }
  if (draft.area.trim().length < 2) {
    nextErrors.area = 'Enter locality or area';
  }
  if (draft.city.trim().length < 2) {
    nextErrors.city = 'Enter city';
  }
  if (draft.state.trim().length < 2) {
    nextErrors.state = 'Enter state';
  }
  if (!/^\d{6}$/.test(draft.pinCode.trim())) {
    nextErrors.pinCode = 'Enter 6-digit PIN';
  }
  return nextErrors;
}

export function buildAddressPayload(
  draft: AddressFormDraft
): Omit<CreateCustomerAddressRequest, 'name' | 'phoneNumber'> {
  const resolvedLabel =
    draft.labelPreset === 'Other'
      ? draft.customLabel.trim() || 'Other'
      : draft.labelPreset;

  return {
    label: resolvedLabel,
    flatNumber: draft.flatNumber.trim(),
    buildingName: draft.buildingName.trim(),
    street: draft.street.trim(),
    area: draft.area.trim(),
    city: draft.city.trim(),
    state: draft.state.trim() || 'Karnataka',
    pinCode: draft.pinCode.trim(),
    ...(draft.latitude !== undefined ? { latitude: draft.latitude } : {}),
    ...(draft.longitude !== undefined ? { longitude: draft.longitude } : {}),
    ...(draft.deliveryInstructions.trim()
      ? { deliveryInstructions: draft.deliveryInstructions.trim() }
      : {}),
  };
}

interface DeliveryAddressFieldsProps {
  value: AddressFormDraft;
  errors?: AddressDraftErrors;
  onChange: Dispatch<SetStateAction<AddressFormDraft>>;
  showSaveAsTags?: boolean;
  showFlatField?: boolean;
  showBuildingField?: boolean;
  flatFieldLabel?: string;
  flatFieldPlaceholder?: string;
  buildingFieldLabel?: string;
  buildingFieldPlaceholder?: string;
  showInstructionsField?: boolean;
  onGpsCoordinatesResolved?: (coords: { latitude: number; longitude: number }) => void;
}

export function DeliveryAddressFields({
  value,
  errors = {},
  onChange,
  showSaveAsTags = true,
  showFlatField = true,
  showBuildingField = true,
  flatFieldLabel = 'Flat / House / Room No. *',
  flatFieldPlaceholder = 'Flat 402, 4th Floor',
  buildingFieldLabel = 'Building / Society / Hotel Name *',
  buildingFieldPlaceholder = 'Green Park Residency',
  showInstructionsField = true,
  onGpsCoordinatesResolved,
}: DeliveryAddressFieldsProps) {
  const [isLocating, setIsLocating] = useState(false);
  const [isLookingUpPin, setIsLookingUpPin] = useState(false);
  const [locationHint, setLocationHint] = useState<string | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [areaSuggestions, setAreaSuggestions] = useState<string[]>([]);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const activePinRequestRef = useRef<string>('');

  const patchDraft = (partial: Partial<AddressFormDraft>) => {
    onChange((prev) => ({ ...prev, ...partial }));
  };

  const handleUseCurrentLocation = async () => {
    if (isLocating) return;
    setIsLocating(true);
    setLocationError(null);
    setLocationHint(null);
    setAreaSuggestions([]);

    try {
      const coords = await getCurrentDeviceCoordinates();
      const resolved = await customerService.reverseGeocode(
        coords.latitude,
        coords.longitude
      );
      activePinRequestRef.current = resolved.pinCode;
      onChange((prev) => ({
        ...prev,
        street: resolved.street,
        area: resolved.area,
        city: resolved.city,
        state: resolved.state || 'Karnataka',
        pinCode: resolved.pinCode,
        buildingName: prev.buildingName.trim()
          ? prev.buildingName
          : (resolved.buildingHint ?? ''),
        latitude: resolved.latitude,
        longitude: resolved.longitude,
      }));
      setLocationHint(`Filled ${resolved.area}, ${resolved.city}. Confirm unit number.`);
      onGpsCoordinatesResolved?.({
        latitude: resolved.latitude,
        longitude: resolved.longitude,
      });
    } catch (error) {
      setLocationError(
        error instanceof Error
          ? error.message
          : 'Unable to fetch GPS location. Please fill the fields manually.'
      );
    } finally {
      setIsLocating(false);
    }
  };

  const handlePinCodeChange = (rawText: string) => {
    const digits = rawText.replace(/\D/g, '').slice(0, 6);
    patchDraft({ pinCode: digits });

    if (digits.length < 6) {
      activePinRequestRef.current = '';
      setIsLookingUpPin(false);
      setAreaSuggestions([]);
      return;
    }

    if (digits === activePinRequestRef.current) {
      return;
    }

    activePinRequestRef.current = digits;
    setIsLookingUpPin(true);
    setLocationError(null);
    setLocationHint(null);

    void customerService
      .lookupPinCode(digits)
      .then((lookup) => {
        if (activePinRequestRef.current !== digits) return;
        setAreaSuggestions(lookup.areaSuggestions);

        if (!lookup.found) {
          setLocationHint(`PIN ${digits} entered — type your area, city, and state below.`);
          return;
        }

        onChange((prev) => {
          if (prev.pinCode !== digits) return prev;
          return {
            ...prev,
            area: lookup.area || prev.area,
            city: lookup.city || prev.city,
            state: lookup.state || prev.state,
            ...(lookup.latitude !== undefined ? { latitude: lookup.latitude } : {}),
            ...(lookup.longitude !== undefined ? { longitude: lookup.longitude } : {}),
          };
        });

        const filledSummary = [lookup.area, lookup.city, lookup.state]
          .filter(Boolean)
          .join(', ');
        if (filledSummary) {
          setLocationHint(`Auto-filled ${filledSummary} from PIN ${digits}.`);
        }
      })
      .catch(() => {
        if (activePinRequestRef.current === digits) {
          setAreaSuggestions([]);
        }
      })
      .finally(() => {
        if (activePinRequestRef.current === digits) {
          setIsLookingUpPin(false);
        }
      });
  };

  const renderFieldStyle = (fieldKey: string, hasError: boolean) => [
    typography.bodyMd,
    styles.textInput,
    focusedField === fieldKey && styles.textInputFocused,
    hasError && styles.textInputError,
  ];

  return (
    <View style={styles.container}>
      <Pressable
        onPress={() => {
          void handleUseCurrentLocation();
        }}
        disabled={isLocating}
        accessibilityRole="button"
        accessibilityLabel="Use Current Location to auto-fill delivery address"
        style={({ pressed }) => [
          styles.gpsButton,
          pressed && styles.gpsButtonPressed,
        ]}
      >
        {isLocating ? (
          <ActivityIndicator size="small" color={palette.primary} />
        ) : (
          <AppIcon name="my_location" size={18} color={palette.primary} />
        )}
        <Text style={[typography.labelMd, styles.gpsButtonLabel]}>
          {isLocating ? 'Detecting GPS location...' : 'Use Current Location'}
        </Text>
      </Pressable>

      {locationHint ? (
        <View style={styles.locationSuccessBanner}>
          <AppIcon name="check_circle" size={15} color={palette.primary} />
          <Text style={[typography.bodySm, styles.locationSuccessText]}>{locationHint}</Text>
        </View>
      ) : null}

      {locationError ? (
        <Text style={[typography.bodySm, styles.errorText]}>{locationError}</Text>
      ) : null}

      {showSaveAsTags ? (
        <View style={styles.fieldGroup}>
          <Text style={[typography.labelMd, styles.fieldLabel]}>Save Address As</Text>
          <View style={styles.tagGrid}>
            {ADDRESS_TAG_OPTIONS.map((tagOption) => {
              const isSelected = value.labelPreset === tagOption.id;
              return (
                <Pressable
                  key={tagOption.id}
                  onPress={() => patchDraft({ labelPreset: tagOption.id })}
                  accessibilityRole="button"
                  accessibilityState={{ selected: isSelected }}
                  style={[styles.tagChip, isSelected && styles.tagChipSelected]}
                >
                  <AppIcon
                    name={tagOption.icon}
                    size={15}
                    color={isSelected ? palette.onPrimary : palette.onSurfaceVariant}
                  />
                  <Text
                    style={[
                      typography.labelMd,
                      { color: isSelected ? palette.onPrimary : palette.onSurfaceVariant },
                    ]}
                  >
                    {tagOption.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      ) : null}

      {showSaveAsTags && value.labelPreset === 'Other' ? (
        <View style={styles.fieldGroup}>
          <Text style={[typography.labelMd, styles.fieldLabel]}>
            Custom Address Label *
          </Text>
          <TextInput
            value={value.customLabel}
            onFocus={() => setFocusedField('customLabel')}
            onBlur={() => setFocusedField((prev) => (prev === 'customLabel' ? null : prev))}
            onChangeText={(text) => patchDraft({ customLabel: text })}
            placeholder="e.g. Parents Home, Hostel, Gym"
            placeholderTextColor={palette.onSurfaceVariant}
            style={renderFieldStyle('customLabel', Boolean(errors.customLabel))}
          />
          {errors.customLabel ? (
            <Text style={[typography.bodySm, styles.errorText]}>{errors.customLabel}</Text>
          ) : null}
        </View>
      ) : null}

      {showFlatField ? (
        <View style={styles.fieldGroup}>
          <Text style={[typography.labelMd, styles.fieldLabel]}>{flatFieldLabel}</Text>
          <TextInput
            value={value.flatNumber}
            onFocus={() => setFocusedField('flatNumber')}
            onBlur={() => setFocusedField((prev) => (prev === 'flatNumber' ? null : prev))}
            onChangeText={(text) => patchDraft({ flatNumber: text })}
            placeholder={flatFieldPlaceholder}
            placeholderTextColor={palette.onSurfaceVariant}
            style={renderFieldStyle('flatNumber', Boolean(errors.flatNumber))}
          />
          {errors.flatNumber ? (
            <Text style={[typography.bodySm, styles.errorText]}>{errors.flatNumber}</Text>
          ) : null}
        </View>
      ) : null}

      {showBuildingField ? (
        <View style={styles.fieldGroup}>
          <Text style={[typography.labelMd, styles.fieldLabel]}>{buildingFieldLabel}</Text>
          <TextInput
            value={value.buildingName}
            onFocus={() => setFocusedField('buildingName')}
            onBlur={() => setFocusedField((prev) => (prev === 'buildingName' ? null : prev))}
            onChangeText={(text) => patchDraft({ buildingName: text })}
            placeholder={buildingFieldPlaceholder}
            placeholderTextColor={palette.onSurfaceVariant}
            style={renderFieldStyle('buildingName', Boolean(errors.buildingName))}
          />
          {errors.buildingName ? (
            <Text style={[typography.bodySm, styles.errorText]}>{errors.buildingName}</Text>
          ) : null}
        </View>
      ) : null}

      <View style={styles.fieldGroup}>
        <Text style={[typography.labelMd, styles.fieldLabel]}>Street / Road *</Text>
        <TextInput
          value={value.street}
          onFocus={() => setFocusedField('street')}
          onBlur={() => setFocusedField((prev) => (prev === 'street' ? null : prev))}
          onChangeText={(text) => patchDraft({ street: text })}
          placeholder="100 Feet Road"
          placeholderTextColor={palette.onSurfaceVariant}
          style={renderFieldStyle('street', Boolean(errors.street))}
        />
        {errors.street ? (
          <Text style={[typography.bodySm, styles.errorText]}>{errors.street}</Text>
        ) : null}
      </View>

      <View style={styles.twoColRow}>
        <View style={[styles.fieldGroup, styles.pinColumn]}>
          <View style={styles.pinLabelRow}>
            <Text style={[typography.labelMd, styles.fieldLabel]}>PIN Code *</Text>
            {isLookingUpPin ? (
              <ActivityIndicator size="small" color={palette.primary} />
            ) : null}
          </View>
          <TextInput
            value={value.pinCode}
            onFocus={() => setFocusedField('pinCode')}
            onBlur={() => setFocusedField((prev) => (prev === 'pinCode' ? null : prev))}
            onChangeText={handlePinCodeChange}
            keyboardType="number-pad"
            maxLength={6}
            placeholder="560038"
            placeholderTextColor={palette.onSurfaceVariant}
            style={renderFieldStyle('pinCode', Boolean(errors.pinCode))}
          />
          {errors.pinCode ? (
            <Text style={[typography.bodySm, styles.errorText]}>{errors.pinCode}</Text>
          ) : null}
        </View>

        <View style={[styles.fieldGroup, styles.cityColumn]}>
          <Text style={[typography.labelMd, styles.fieldLabel]}>City *</Text>
          <TextInput
            value={value.city}
            onFocus={() => setFocusedField('city')}
            onBlur={() => setFocusedField((prev) => (prev === 'city' ? null : prev))}
            onChangeText={(text) => patchDraft({ city: text })}
            placeholder="Bengaluru"
            placeholderTextColor={palette.onSurfaceVariant}
            style={renderFieldStyle('city', Boolean(errors.city))}
          />
          {errors.city ? (
            <Text style={[typography.bodySm, styles.errorText]}>{errors.city}</Text>
          ) : null}
        </View>
      </View>

      <View style={styles.fieldGroup}>
        <Text style={[typography.labelMd, styles.fieldLabel]}>Area / Neighbourhood *</Text>
        <TextInput
          value={value.area}
          onFocus={() => setFocusedField('area')}
          onBlur={() => setFocusedField((prev) => (prev === 'area' ? null : prev))}
          onChangeText={(text) => patchDraft({ area: text })}
          placeholder="Indiranagar"
          placeholderTextColor={palette.onSurfaceVariant}
          style={renderFieldStyle('area', Boolean(errors.area))}
        />
        {areaSuggestions.length > 1 ? (
          <View style={styles.suggestionRow}>
            {areaSuggestions.map((locality) => {
              const isPicked = value.area.trim().toLowerCase() === locality.toLowerCase();
              return (
                <Pressable
                  key={locality}
                  onPress={() => patchDraft({ area: locality })}
                  style={[
                    styles.suggestionChip,
                    isPicked && styles.suggestionChipActive,
                  ]}
                >
                  <Text
                    style={[
                      typography.labelSm,
                      { color: isPicked ? palette.onPrimary : palette.primary },
                    ]}
                  >
                    {locality}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ) : null}
        {errors.area ? (
          <Text style={[typography.bodySm, styles.errorText]}>{errors.area}</Text>
        ) : null}
      </View>

      <View style={styles.fieldGroup}>
        <Text style={[typography.labelMd, styles.fieldLabel]}>State *</Text>
        <TextInput
          value={value.state}
          onFocus={() => setFocusedField('state')}
          onBlur={() => setFocusedField((prev) => (prev === 'state' ? null : prev))}
          onChangeText={(text) => patchDraft({ state: text })}
          placeholder="Karnataka"
          placeholderTextColor={palette.onSurfaceVariant}
          style={renderFieldStyle('state', Boolean(errors.state))}
        />
        {errors.state ? (
          <Text style={[typography.bodySm, styles.errorText]}>{errors.state}</Text>
        ) : null}
      </View>

      {showInstructionsField ? (
        <View style={styles.fieldGroup}>
          <Text style={[typography.labelMd, styles.fieldLabel]}>
            Delivery Instructions (Optional)
          </Text>
          <TextInput
            value={value.deliveryInstructions}
            onFocus={() => setFocusedField('deliveryInstructions')}
            onBlur={() =>
              setFocusedField((prev) => (prev === 'deliveryInstructions' ? null : prev))
            }
            onChangeText={(text) => patchDraft({ deliveryInstructions: text })}
            placeholder="Near metro pillar, gate code, or leave at reception"
            placeholderTextColor={palette.onSurfaceVariant}
            style={renderFieldStyle('deliveryInstructions', false)}
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.gutterMd,
  },
  gpsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.gutterSm,
    paddingVertical: spacing.gutterSm + 2,
    paddingHorizontal: spacing.gutterMd,
    borderRadius: radii.md,
    backgroundColor: palette.primarySoft,
    borderWidth: 1,
    borderColor: palette.primary,
  },
  gpsButtonPressed: {
    backgroundColor: palette.primaryContainer,
  },
  gpsButtonLabel: {
    color: palette.primary,
  },
  locationSuccessBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
    backgroundColor: palette.surfaceContainerLow,
    borderRadius: radii.md,
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: spacing.gutterSm,
  },
  locationSuccessText: {
    flex: 1,
    color: palette.primary,
  },
  tagGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.gutterSm,
  },
  tagChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: spacing.gutterSm,
    borderRadius: radii.full,
    backgroundColor: palette.background,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
  },
  tagChipSelected: {
    backgroundColor: palette.primary,
    borderColor: palette.primary,
  },
  fieldGroup: {
    gap: spacing.gutterXs,
  },
  pinLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 4,
  },
  fieldLabel: {
    color: palette.onSurface,
  },
  textInput: {
    backgroundColor: palette.background,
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
    backgroundColor: palette.surface,
  },
  textInputError: {
    borderColor: palette.error,
  },
  twoColRow: {
    flexDirection: 'row',
    gap: spacing.gutterSm,
    alignItems: 'flex-start',
  },
  cityColumn: {
    flex: 1,
    minWidth: 0,
  },
  pinColumn: {
    width: 120,
  },
  suggestionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 4,
  },
  suggestionChip: {
    paddingHorizontal: spacing.gutterSm,
    paddingVertical: 4,
    borderRadius: radii.full,
    backgroundColor: palette.primarySoft,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
  },
  suggestionChipActive: {
    backgroundColor: palette.primary,
    borderColor: palette.primary,
  },
  errorText: {
    color: palette.error,
  },
});
