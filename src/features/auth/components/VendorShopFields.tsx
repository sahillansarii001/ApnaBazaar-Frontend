import { type Dispatch, type SetStateAction, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { AppIcon } from '@/components/common/AppIcon';
import {
  type AddressDraftErrors,
  type AddressFormDraft,
  DeliveryAddressFields,
} from '@/components/forms/DeliveryAddressFields';
import { OptionalImageField } from '@/components/forms/OptionalImageField';
import { palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import { getCurrentDeviceCoordinates } from '@/utils/deviceLocation';
import type { SelectedShopImage } from '@/utils/shopImagePicker';

interface VendorShopFieldsProps {
  addressDraft: AddressFormDraft;
  addressErrors: AddressDraftErrors;
  onChangeAddress: Dispatch<SetStateAction<AddressFormDraft>>;
  mapLink: string;
  mapLinkError?: string;
  onChangeMapLink: (nextUrl: string) => void;
  shopImage: SelectedShopImage | null;
  onChangeShopImage: (nextImage: SelectedShopImage | null) => void;
}

function buildGoogleMapsPinUrl(latitude: number, longitude: number): string {
  return `https://www.google.com/maps/search/?api=1&query=${latitude.toFixed(6)},${longitude.toFixed(6)}`;
}

export function VendorShopFields({
  addressDraft,
  addressErrors,
  onChangeAddress,
  mapLink,
  mapLinkError,
  onChangeMapLink,
  shopImage,
  onChangeShopImage,
}: VendorShopFieldsProps) {
  const [isGeneratingMapLink, setIsGeneratingMapLink] = useState(false);
  const [mapLinkNotice, setMapLinkNotice] = useState<string | null>(null);
  const [focusedMapField, setFocusedMapField] = useState(false);

  const handleGenerateGpsMapLink = async () => {
    if (isGeneratingMapLink) return;
    setMapLinkNotice(null);

    if (addressDraft.latitude !== undefined && addressDraft.longitude !== undefined) {
      onChangeMapLink(buildGoogleMapsPinUrl(addressDraft.latitude, addressDraft.longitude));
      return;
    }

    setIsGeneratingMapLink(true);
    try {
      const coords = await getCurrentDeviceCoordinates();
      onChangeAddress((prev) => ({
        ...prev,
        latitude: coords.latitude,
        longitude: coords.longitude,
      }));
      onChangeMapLink(buildGoogleMapsPinUrl(coords.latitude, coords.longitude));
    } catch (error) {
      setMapLinkNotice(
        error instanceof Error
          ? error.message
          : 'Unable to fetch GPS link. Paste your Google Maps shop URL manually.'
      );
    } finally {
      setIsGeneratingMapLink(false);
    }
  };

  return (
    <View style={styles.sectionWrapper}>
      <View style={styles.sectionDivider} />

      <View style={styles.sectionHeadingBlock}>
        <Text style={[typography.titleMd, styles.headingTitle]}>Shop Address</Text>
        <Text style={[typography.bodySm, styles.mutedText]}>
          Use GPS or PIN code to auto-fill your kirana location
        </Text>
      </View>

      <DeliveryAddressFields
        value={addressDraft}
        errors={addressErrors}
        onChange={onChangeAddress}
        showSaveAsTags={false}
        flatFieldLabel="Shop No. / Floor *"
        flatFieldPlaceholder="Shop 7, Ground Floor"
        buildingFieldLabel="Building / Market / Complex Name *"
        buildingFieldPlaceholder="Lakshmi Arcade"
        showInstructionsField={false}
        onGpsCoordinatesResolved={({ latitude, longitude }) => {
          if (!mapLink.trim()) {
            onChangeMapLink(buildGoogleMapsPinUrl(latitude, longitude));
          }
        }}
      />

      <View style={styles.fieldGroup}>
        <View style={styles.mapLabelRow}>
          <Text style={[typography.labelMd, styles.headingTitle]}>
            Shop Location Map Link *
          </Text>
          <Pressable
            onPress={() => {
              void handleGenerateGpsMapLink();
            }}
            disabled={isGeneratingMapLink}
            style={styles.gpsLinkChip}
          >
            {isGeneratingMapLink ? (
              <ActivityIndicator size="small" color={palette.primary} />
            ) : (
              <AppIcon name="my_location" size={14} color={palette.primary} />
            )}
            <Text style={[typography.labelSm, styles.gpsLinkText]}>
              Use GPS Pin
            </Text>
          </Pressable>
        </View>

        <TextInput
          value={mapLink}
          onFocus={() => setFocusedMapField(true)}
          onBlur={() => setFocusedMapField(false)}
          onChangeText={(text) => {
            setMapLinkNotice(null);
            onChangeMapLink(text);
          }}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="url"
          placeholder="https://maps.google.com/?q=12.9784,77.6408"
          placeholderTextColor={palette.onSurfaceVariant}
          style={[
            typography.bodyMd,
            styles.textInput,
            focusedMapField && styles.textInputFocused,
            Boolean(mapLinkError) && styles.textInputError,
          ]}
        />

        {mapLinkError ? (
          <Text style={[typography.bodySm, styles.errorText]}>{mapLinkError}</Text>
        ) : mapLinkNotice ? (
          <Text style={[typography.bodySm, styles.errorText]}>{mapLinkNotice}</Text>
        ) : null}
      </View>

      <OptionalImageField
        title="Shop Image"
        subtitle="Storefront photo shown to nearby customers"
        uploadLabel="Upload Shop Image (Optional)"
        icon="storefront"
        aspect={[16, 10]}
        defaultFileName="shop-cover.jpg"
        permissionMessage="Photo library permission is required to upload a shop image."
        value={shopImage}
        onChange={onChangeShopImage}
      />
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
  sectionHeadingBlock: {
    gap: 2,
  },
  headingTitle: {
    color: palette.onSurface,
  },
  mutedText: {
    color: palette.onSurfaceVariant,
  },
  fieldGroup: {
    gap: spacing.gutterXs,
  },
  mapLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  gpsLinkChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.gutterSm,
    paddingVertical: 4,
    borderRadius: radii.full,
    backgroundColor: palette.primarySoft,
  },
  gpsLinkText: {
    color: palette.primary,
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
