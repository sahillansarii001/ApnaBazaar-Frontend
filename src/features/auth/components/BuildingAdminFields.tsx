import { type Dispatch, type SetStateAction, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { AppIcon } from '@/components/common/AppIcon';
import {
  type AddressDraftErrors,
  type AddressFormDraft,
  DeliveryAddressFields,
} from '@/components/forms/DeliveryAddressFields';
import { OptionalImageField } from '@/components/forms/OptionalImageField';
import { palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { SelectedShopImage } from '@/utils/shopImagePicker';

export type BuildingDesignationPreset =
  | 'Society Secretary'
  | 'Committee Member'
  | 'Facility Manager'
  | 'Building Owner'
  | 'Other';

const DESIGNATION_OPTIONS: BuildingDesignationPreset[] = [
  'Society Secretary',
  'Committee Member',
  'Facility Manager',
  'Building Owner',
  'Other',
];

export interface BuildingSignupDraft {
  designationPreset: BuildingDesignationPreset;
  customDesignation: string;
  buildingName: string;
  societyFullName: string;
  totalFloors: string;
  totalFlats: string;
}

export type BuildingDraftErrors = Partial<
  Record<'customDesignation' | 'buildingName' | 'societyFullName', string>
>;

export const EMPTY_BUILDING_SIGNUP_DRAFT: BuildingSignupDraft = {
  designationPreset: 'Society Secretary',
  customDesignation: '',
  buildingName: '',
  societyFullName: '',
  totalFloors: '',
  totalFlats: '',
};

export function validateBuildingSignupDraft(
  draft: BuildingSignupDraft
): BuildingDraftErrors {
  const nextErrors: BuildingDraftErrors = {};
  if (
    draft.designationPreset === 'Other' &&
    draft.customDesignation.trim().length < 2
  ) {
    nextErrors.customDesignation = 'Enter your role/designation in society';
  }
  if (draft.buildingName.trim().length < 2) {
    nextErrors.buildingName = 'Enter apartment or building name';
  }
  if (draft.societyFullName.trim().length < 2) {
    nextErrors.societyFullName = 'Enter full society / RWA name';
  }
  return nextErrors;
}

export function resolveBuildingDesignation(draft: BuildingSignupDraft): string {
  return draft.designationPreset === 'Other'
    ? draft.customDesignation.trim() || 'Society Admin'
    : draft.designationPreset;
}

interface BuildingAdminFieldsProps {
  buildingDraft: BuildingSignupDraft;
  buildingErrors: BuildingDraftErrors;
  onChangeBuilding: Dispatch<SetStateAction<BuildingSignupDraft>>;
  addressDraft: AddressFormDraft;
  addressErrors: AddressDraftErrors;
  onChangeAddress: Dispatch<SetStateAction<AddressFormDraft>>;
  buildingImage: SelectedShopImage | null;
  onChangeBuildingImage: (nextImage: SelectedShopImage | null) => void;
}

export function BuildingAdminFields({
  buildingDraft,
  buildingErrors,
  onChangeBuilding,
  addressDraft,
  addressErrors,
  onChangeAddress,
  buildingImage,
  onChangeBuildingImage,
}: BuildingAdminFieldsProps) {
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const patchBuilding = (partial: Partial<BuildingSignupDraft>) => {
    onChangeBuilding((prev) => ({ ...prev, ...partial }));
  };

  return (
    <View style={styles.sectionWrapper}>
      <View style={styles.sectionDivider} />

      <View style={styles.fieldGroup}>
        <Text style={[typography.labelMd, styles.fieldLabel]}>
          Designation in Society *
        </Text>
        <View style={styles.chipGrid}>
          {DESIGNATION_OPTIONS.map((option) => {
            const isSelected = buildingDraft.designationPreset === option;
            return (
              <Pressable
                key={option}
                onPress={() => patchBuilding({ designationPreset: option })}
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

      {buildingDraft.designationPreset === 'Other' ? (
        <View style={styles.fieldGroup}>
          <Text style={[typography.labelMd, styles.fieldLabel]}>
            Specify Designation *
          </Text>
          <TextInput
            value={buildingDraft.customDesignation}
            onFocus={() => setFocusedField('customDesignation')}
            onBlur={() =>
              setFocusedField((prev) => (prev === 'customDesignation' ? null : prev))
            }
            onChangeText={(text) => patchBuilding({ customDesignation: text })}
            placeholder="e.g. Association Treasurer, Estate Supervisor"
            placeholderTextColor={palette.onSurfaceVariant}
            style={[
              typography.bodyMd,
              styles.textInput,
              focusedField === 'customDesignation' && styles.textInputFocused,
              Boolean(buildingErrors.customDesignation) && styles.textInputError,
            ]}
          />
          {buildingErrors.customDesignation ? (
            <Text style={[typography.bodySm, styles.errorText]}>
              {buildingErrors.customDesignation}
            </Text>
          ) : null}
        </View>
      ) : null}

      <View style={styles.fieldGroup}>
        <Text style={[typography.labelMd, styles.fieldLabel]}>
          Building / Apartment Name *
        </Text>
        <TextInput
          value={buildingDraft.buildingName}
          onFocus={() => setFocusedField('buildingName')}
          onBlur={() =>
            setFocusedField((prev) => (prev === 'buildingName' ? null : prev))
          }
          onChangeText={(text) => patchBuilding({ buildingName: text })}
          placeholder="Green Heights"
          placeholderTextColor={palette.onSurfaceVariant}
          style={[
            typography.bodyMd,
            styles.textInput,
            focusedField === 'buildingName' && styles.textInputFocused,
            Boolean(buildingErrors.buildingName) && styles.textInputError,
          ]}
        />
        {buildingErrors.buildingName ? (
          <Text style={[typography.bodySm, styles.errorText]}>
            {buildingErrors.buildingName}
          </Text>
        ) : null}
      </View>

      <View style={styles.fieldGroup}>
        <Text style={[typography.labelMd, styles.fieldLabel]}>
          Full Society / RWA Name *
        </Text>
        <TextInput
          value={buildingDraft.societyFullName}
          onFocus={() => setFocusedField('societyFullName')}
          onBlur={() =>
            setFocusedField((prev) => (prev === 'societyFullName' ? null : prev))
          }
          onChangeText={(text) => patchBuilding({ societyFullName: text })}
          placeholder="Green Heights Co-op Housing Society Ltd."
          placeholderTextColor={palette.onSurfaceVariant}
          style={[
            typography.bodyMd,
            styles.textInput,
            focusedField === 'societyFullName' && styles.textInputFocused,
            Boolean(buildingErrors.societyFullName) && styles.textInputError,
          ]}
        />
        {buildingErrors.societyFullName ? (
          <Text style={[typography.bodySm, styles.errorText]}>
            {buildingErrors.societyFullName}
          </Text>
        ) : null}
      </View>

      <View style={styles.addressHeadingBlock}>
        <Text style={[typography.titleMd, styles.fieldLabel]}>Building Address</Text>
        <Text style={[typography.bodySm, styles.mutedText]}>
          Use GPS or 6-digit PIN code to auto-fill society locality
        </Text>
      </View>

      <DeliveryAddressFields
        value={addressDraft}
        errors={addressErrors}
        onChange={onChangeAddress}
        showSaveAsTags={false}
        showFlatField={false}
        showBuildingField={false}
        showInstructionsField={false}
      />

      <View style={styles.twoColRow}>
        <View style={[styles.fieldGroup, styles.halfCol]}>
          <Text style={[typography.labelMd, styles.fieldLabel]}>
            Total Floors (Optional)
          </Text>
          <TextInput
            value={buildingDraft.totalFloors}
            onFocus={() => setFocusedField('totalFloors')}
            onBlur={() =>
              setFocusedField((prev) => (prev === 'totalFloors' ? null : prev))
            }
            onChangeText={(text) =>
              patchBuilding({ totalFloors: text.replace(/\D/g, '').slice(0, 3) })
            }
            keyboardType="number-pad"
            placeholder="e.g. 12"
            placeholderTextColor={palette.onSurfaceVariant}
            style={[
              typography.bodyMd,
              styles.textInput,
              focusedField === 'totalFloors' && styles.textInputFocused,
            ]}
          />
        </View>

        <View style={[styles.fieldGroup, styles.halfCol]}>
          <Text style={[typography.labelMd, styles.fieldLabel]}>
            Total Flats (Optional)
          </Text>
          <TextInput
            value={buildingDraft.totalFlats}
            onFocus={() => setFocusedField('totalFlats')}
            onBlur={() =>
              setFocusedField((prev) => (prev === 'totalFlats' ? null : prev))
            }
            onChangeText={(text) =>
              patchBuilding({ totalFlats: text.replace(/\D/g, '').slice(0, 4) })
            }
            keyboardType="number-pad"
            placeholder="e.g. 96"
            placeholderTextColor={palette.onSurfaceVariant}
            style={[
              typography.bodyMd,
              styles.textInput,
              focusedField === 'totalFlats' && styles.textInputFocused,
            ]}
          />
        </View>
      </View>

      <OptionalImageField
        title="Building Photo"
        subtitle="Entrance or society front photo shown to residents"
        uploadLabel="Upload Building Photo (Optional)"
        icon="apartment"
        aspect={[16, 9]}
        defaultFileName="building-front.jpg"
        permissionMessage="Photo library permission is required to upload a building photo."
        value={buildingImage}
        onChange={onChangeBuildingImage}
      />

      <View style={styles.approvalNotice}>
        <AppIcon name="info" size={16} color={palette.primary} />
        <Text style={[typography.bodySm, styles.approvalNoticeText]}>
          No extra document upload needed — Super Admin will review and approve your
          society listing manually.
        </Text>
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
  addressHeadingBlock: {
    gap: 2,
  },
  twoColRow: {
    flexDirection: 'row',
    gap: spacing.gutterSm,
    alignItems: 'flex-start',
  },
  halfCol: {
    flex: 1,
    minWidth: 0,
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
  approvalNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
    backgroundColor: palette.surfaceContainerLow,
    borderRadius: radii.md,
    padding: spacing.gutterMd,
  },
  approvalNoticeText: {
    flex: 1,
    color: palette.onSurfaceVariant,
  },
  errorText: {
    color: palette.error,
  },
});
