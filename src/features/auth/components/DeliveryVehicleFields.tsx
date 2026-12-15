import { type Dispatch, type SetStateAction, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';

export type DeliveryVehicleTypePreset =
  | 'Two-Wheeler'
  | 'Electric Scooter'
  | 'Bicycle'
  | 'Cargo Auto'
  | 'Other';

const VEHICLE_TYPE_OPTIONS: DeliveryVehicleTypePreset[] = [
  'Two-Wheeler',
  'Electric Scooter',
  'Bicycle',
  'Cargo Auto',
  'Other',
];

export interface DeliveryVehicleDraft {
  vehicleTypePreset: DeliveryVehicleTypePreset;
  customVehicleType: string;
  vehicleNumber: string;
  serviceZone: string;
}

export type DeliveryVehicleErrors = Partial<
  Record<'customVehicleType' | 'vehicleNumber' | 'serviceZone', string>
>;

export const EMPTY_DELIVERY_VEHICLE_DRAFT: DeliveryVehicleDraft = {
  vehicleTypePreset: 'Two-Wheeler',
  customVehicleType: '',
  vehicleNumber: '',
  serviceZone: '',
};

export function resolveDeliveryVehicleType(draft: DeliveryVehicleDraft): string {
  return draft.vehicleTypePreset === 'Other'
    ? draft.customVehicleType.trim() || 'Two-Wheeler'
    : draft.vehicleTypePreset;
}

export function validateDeliveryVehicleDraft(
  draft: DeliveryVehicleDraft
): DeliveryVehicleErrors {
  const nextErrors: DeliveryVehicleErrors = {};
  if (
    draft.vehicleTypePreset === 'Other' &&
    draft.customVehicleType.trim().length < 2
  ) {
    nextErrors.customVehicleType = 'Enter your delivery vehicle type';
  }
  if (draft.vehicleTypePreset !== 'Bicycle') {
    const cleanedReg = draft.vehicleNumber.replace(/\s+/g, '').trim();
    if (cleanedReg.length < 4) {
      nextErrors.vehicleNumber =
        'Enter vehicle registration number (e.g. KA-03-AB-1234)';
    }
  }
  if (draft.serviceZone.trim() && draft.serviceZone.trim().length < 2) {
    nextErrors.serviceZone = 'Enter a valid delivery area or zone';
  }
  return nextErrors;
}

interface DeliveryVehicleFieldsProps {
  draft: DeliveryVehicleDraft;
  errors: DeliveryVehicleErrors;
  onChange: Dispatch<SetStateAction<DeliveryVehicleDraft>>;
}

export function DeliveryVehicleFields({
  draft,
  errors,
  onChange,
}: DeliveryVehicleFieldsProps) {
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const patchDraft = (partial: Partial<DeliveryVehicleDraft>) => {
    onChange((prev) => ({ ...prev, ...partial }));
  };

  const isBicycleSelected = draft.vehicleTypePreset === 'Bicycle';

  return (
    <View style={styles.sectionWrapper}>
      <View style={styles.sectionDivider} />

      <View style={styles.headingBlock}>
        <Text style={[typography.titleMd, styles.fieldLabel]}>Vehicle Details</Text>
        <Text style={[typography.bodySm, styles.mutedText]}>
          Add your delivery vehicle information for dispatch and hub verification
        </Text>
      </View>

      <View style={styles.fieldGroup}>
        <Text style={[typography.labelMd, styles.fieldLabel]}>Vehicle Type *</Text>
        <View style={styles.chipGrid}>
          {VEHICLE_TYPE_OPTIONS.map((option) => {
            const isSelected = draft.vehicleTypePreset === option;
            return (
              <Pressable
                key={option}
                onPress={() =>
                  patchDraft({
                    vehicleTypePreset: option,
                    ...(option === 'Bicycle' ? { vehicleNumber: '' } : {}),
                  })
                }
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected }}
                style={[styles.chip, isSelected && styles.chipSelected]}
              >
                <Text
                  style={[
                    typography.labelSm,
                    {
                      color: isSelected ? palette.onPrimary : palette.onSurfaceVariant,
                    },
                  ]}
                >
                  {option}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {draft.vehicleTypePreset === 'Other' ? (
        <View style={styles.fieldGroup}>
          <Text style={[typography.labelMd, styles.fieldLabel]}>
            Specify Vehicle Type *
          </Text>
          <TextInput
            value={draft.customVehicleType}
            onFocus={() => setFocusedField('customVehicleType')}
            onBlur={() =>
              setFocusedField((prev) =>
                prev === 'customVehicleType' ? null : prev
              )
            }
            onChangeText={(text) => patchDraft({ customVehicleType: text })}
            placeholder="e.g. Pickup Van / 3-Wheeler"
            placeholderTextColor={palette.onSurfaceVariant}
            style={[
              typography.bodyMd,
              styles.textInput,
              focusedField === 'customVehicleType' && styles.textInputFocused,
              Boolean(errors.customVehicleType) && styles.textInputError,
            ]}
          />
          {errors.customVehicleType ? (
            <Text style={[typography.bodySm, styles.errorText]}>
              {errors.customVehicleType}
            </Text>
          ) : null}
        </View>
      ) : null}

      {!isBicycleSelected ? (
        <View style={styles.fieldGroup}>
          <Text style={[typography.labelMd, styles.fieldLabel]}>
            Vehicle Registration Number *
          </Text>
          <TextInput
            value={draft.vehicleNumber}
            onFocus={() => setFocusedField('vehicleNumber')}
            onBlur={() =>
              setFocusedField((prev) => (prev === 'vehicleNumber' ? null : prev))
            }
            onChangeText={(text) =>
              patchDraft({ vehicleNumber: text.toUpperCase() })
            }
            autoCapitalize="characters"
            autoCorrect={false}
            placeholder="KA-03-AB-1234"
            placeholderTextColor={palette.onSurfaceVariant}
            style={[
              typography.bodyMd,
              styles.textInput,
              focusedField === 'vehicleNumber' && styles.textInputFocused,
              Boolean(errors.vehicleNumber) && styles.textInputError,
            ]}
          />
          {errors.vehicleNumber ? (
            <Text style={[typography.bodySm, styles.errorText]}>
              {errors.vehicleNumber}
            </Text>
          ) : null}
        </View>
      ) : null}

      <View style={styles.fieldGroup}>
        <Text style={[typography.labelMd, styles.fieldLabel]}>
          Preferred Delivery Zone (Optional)
        </Text>
        <TextInput
          value={draft.serviceZone}
          onFocus={() => setFocusedField('serviceZone')}
          onBlur={() =>
            setFocusedField((prev) => (prev === 'serviceZone' ? null : prev))
          }
          onChangeText={(text) => patchDraft({ serviceZone: text })}
          placeholder="e.g. Indiranagar, Bengaluru"
          placeholderTextColor={palette.onSurfaceVariant}
          style={[
            typography.bodyMd,
            styles.textInput,
            focusedField === 'serviceZone' && styles.textInputFocused,
            Boolean(errors.serviceZone) && styles.textInputError,
          ]}
        />
        {errors.serviceZone ? (
          <Text style={[typography.bodySm, styles.errorText]}>
            {errors.serviceZone}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sectionWrapper: {
    gap: spacing.gutterMd,
  },
  sectionDivider: {
    height: 1,
    backgroundColor: palette.outlineVariant,
    marginTop: spacing.gutterXs,
  },
  headingBlock: {
    gap: 2,
  },
  fieldGroup: {
    gap: spacing.gutterXs,
  },
  fieldLabel: {
    color: palette.onSurface,
  },
  mutedText: {
    color: palette.onSurfaceVariant,
  },
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.gutterSm,
  },
  chip: {
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: spacing.gutterSm,
    borderRadius: radii.full,
    backgroundColor: palette.background,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
  },
  chipSelected: {
    backgroundColor: palette.primary,
    borderColor: palette.primary,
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
  errorText: {
    color: palette.error,
  },
});
