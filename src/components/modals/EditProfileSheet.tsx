import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { ActionButton } from '@/components/buttons/ActionButton';
import { AppIcon } from '@/components/common/AppIcon';
import { ProfileAvatarBadge } from '@/components/common/ProfileAvatarBadge';
import { BottomSheetModal } from '@/components/modals/BottomSheetModal';
import { useSessionStore } from '@/store/sessionStore';
import { palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { UpdateMyProfileRequest } from '@/types/api';
import type { UserRole, UserSession } from '@/types/domain';
import { pickOptionalPhoto, type SelectedShopImage } from '@/utils/shopImagePicker';

interface EditProfileSheetProps {
  visible: boolean;
  onClose: () => void;
  onSaved?: (updatedSession: UserSession) => void;
}

const ROLE_SUBTITLE: Record<UserRole, string> = {
  customer: 'Update your personal contact details and delivery zone',
  vendor: 'Update your owner contact info and store details',
  delivery: 'Update your contact details, service zone and vehicle info',
  'building-admin': 'Update your committee contact info and designation',
  'super-admin': 'Update your administrator account contact details',
};

function splitNameParts(session: UserSession): { firstName: string; lastName: string } {
  if (session.firstName) {
    return {
      firstName: session.firstName,
      lastName: session.lastName ?? '',
    };
  }
  const tokens = session.fullName.trim().split(/\s+/).filter(Boolean);
  return {
    firstName: tokens[0] ?? '',
    lastName: tokens.length > 1 ? tokens.slice(1).join(' ') : '',
  };
}

interface EditProfileFormProps {
  session: UserSession;
  onClose: () => void;
  onSaved?: (updatedSession: UserSession) => void;
}

function EditProfileForm({ session, onClose, onSaved }: EditProfileFormProps) {
  const updateMyProfile = useSessionStore((state) => state.updateMyProfile);
  const initialNames = splitNameParts(session);

  const [firstName, setFirstName] = useState(initialNames.firstName);
  const [lastName, setLastName] = useState(initialNames.lastName);
  const [phone, setPhone] = useState(session.phone ?? '');
  const [email, setEmail] = useState(session.email ?? '');
  const [zone, setZone] = useState(session.zone ?? '');
  const [shopName, setShopName] = useState(session.shopName ?? '');
  const [vehicleType, setVehicleType] = useState(session.vehicleType ?? '');
  const [vehicleNumber, setVehicleNumber] = useState(session.vehicleNumber ?? '');
  const [designation, setDesignation] = useState(session.designation ?? '');
  const [selectedAvatar, setSelectedAvatar] = useState<SelectedShopImage | null>(null);
  const [removeExistingAvatar, setRemoveExistingAvatar] = useState(false);
  const [isPickingAvatar, setIsPickingAvatar] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const displayedAvatarUri = selectedAvatar
    ? selectedAvatar.previewUri
    : removeExistingAvatar
      ? null
      : session.avatarUrl;

  const handleChooseProfilePhoto = async () => {
    if (isPickingAvatar) return;
    setErrorMessage(null);
    setIsPickingAvatar(true);
    try {
      const picked = await pickOptionalPhoto({
        aspect: [1, 1],
        defaultFileName: 'profile-photo.jpg',
        permissionMessage: 'Photo library permission is required to upload your profile picture.',
      });
      if (picked) {
        setSelectedAvatar(picked);
        setRemoveExistingAvatar(false);
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Unable to select profile picture.'
      );
    } finally {
      setIsPickingAvatar(false);
    }
  };

  const handleSave = async () => {
    const trimmedFirst = firstName.trim();
    const trimmedLast = lastName.trim();
    const fullName = [trimmedFirst, trimmedLast].filter(Boolean).join(' ').trim();
    const trimmedPhone = phone.trim();
    const trimmedEmail = email.trim();

    if (fullName.length < 2) {
      setErrorMessage('Please enter your first name (at least 2 characters total).');
      return;
    }
    if (trimmedPhone.replace(/\D/g, '').length < 10) {
      setErrorMessage('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMessage('Please enter a valid email address.');
      return;
    }
    if (session.role === 'vendor' && shopName.trim() && shopName.trim().length < 2) {
      setErrorMessage('Shop name must be at least 2 characters.');
      return;
    }

    const payload: UpdateMyProfileRequest = {
      firstName: trimmedFirst,
      lastName: trimmedLast,
      fullName,
      phone: trimmedPhone,
      email: trimmedEmail,
      ...(selectedAvatar
        ? { avatarUrl: selectedAvatar.dataUrl }
        : removeExistingAvatar
          ? { avatarUrl: '' }
          : {}),
    };

    if (session.role === 'customer' && zone.trim()) {
      payload.zone = zone.trim();
    }
    if (session.role === 'vendor') {
      if (shopName.trim()) payload.shopName = shopName.trim();
      if (zone.trim()) payload.zone = zone.trim();
    }
    if (session.role === 'delivery') {
      if (zone.trim()) payload.zone = zone.trim();
      if (vehicleType.trim()) payload.vehicleType = vehicleType.trim();
      payload.vehicleNumber = vehicleNumber.trim();
    }
    if (session.role === 'building-admin' && designation.trim()) {
      payload.designation = designation.trim();
    }

    setErrorMessage(null);
    setIsSaving(true);
    try {
      const updatedSession = await updateMyProfile(payload);
      onSaved?.(updatedSession);
      onClose();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Unable to save profile changes.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <View style={styles.formContainer}>
      {errorMessage ? (
        <View style={styles.errorBanner}>
          <Text style={[typography.bodySm, styles.errorText]}>{errorMessage}</Text>
        </View>
      ) : null}

      <View style={styles.avatarSection}>
        <ProfileAvatarBadge
          uri={displayedAvatarUri}
          name={[firstName, lastName].filter(Boolean).join(' ') || session.fullName}
          size={68}
        />
        <View style={styles.avatarMetaCol}>
          <Text style={[typography.labelMd, styles.label]}>Profile Picture</Text>
          <Text style={[typography.bodySm, styles.avatarSubtitle]}>
            Shown across your account and orders
          </Text>
          <View style={styles.avatarActionsRow}>
            <Pressable
              onPress={() => {
                void handleChooseProfilePhoto();
              }}
              accessibilityRole="button"
              style={styles.avatarPillBtn}
            >
              <AppIcon name="edit" size={14} color={palette.primary} />
              <Text style={[typography.labelSm, styles.primaryText]}>
                {isPickingAvatar
                  ? 'Opening...'
                  : displayedAvatarUri
                    ? 'Change Photo'
                    : 'Upload Photo'}
              </Text>
            </Pressable>
            {displayedAvatarUri ? (
              <Pressable
                onPress={() => {
                  setSelectedAvatar(null);
                  setRemoveExistingAvatar(Boolean(session.avatarUrl));
                }}
                accessibilityRole="button"
                style={[styles.avatarPillBtn, styles.removeAvatarBtn]}
              >
                <Text style={[typography.labelSm, styles.errorText]}>Remove</Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      </View>

      <View style={styles.rowFields}>
        <View style={[styles.fieldGroup, styles.halfField]}>
          <Text style={[typography.labelMd, styles.label]}>First Name</Text>
          <TextInput
            value={firstName}
            onChangeText={setFirstName}
            placeholder="First name"
            placeholderTextColor={palette.onSurfaceVariant}
            style={styles.input}
            autoCapitalize="words"
          />
        </View>
        <View style={[styles.fieldGroup, styles.halfField]}>
          <Text style={[typography.labelMd, styles.label]}>Last Name</Text>
          <TextInput
            value={lastName}
            onChangeText={setLastName}
            placeholder="Last name"
            placeholderTextColor={palette.onSurfaceVariant}
            style={styles.input}
            autoCapitalize="words"
          />
        </View>
      </View>

      <View style={styles.fieldGroup}>
        <Text style={[typography.labelMd, styles.label]}>Mobile Number</Text>
        <TextInput
          value={phone}
          onChangeText={setPhone}
          placeholder="+91 98765 43210"
          placeholderTextColor={palette.onSurfaceVariant}
          style={styles.input}
          keyboardType="phone-pad"
        />
      </View>

      <View style={styles.fieldGroup}>
        <Text style={[typography.labelMd, styles.label]}>Email Address</Text>
        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder="name@example.com"
          placeholderTextColor={palette.onSurfaceVariant}
          style={styles.input}
          keyboardType="email-address"
          autoCapitalize="none"
        />
      </View>

      {session.role === 'customer' ? (
        <View style={styles.fieldGroup}>
          <Text style={[typography.labelMd, styles.label]}>Preferred Delivery Zone</Text>
          <TextInput
            value={zone}
            onChangeText={setZone}
            placeholder="e.g. Indiranagar"
            placeholderTextColor={palette.onSurfaceVariant}
            style={styles.input}
          />
        </View>
      ) : null}

      {session.role === 'vendor' ? (
        <>
          <View style={styles.fieldGroup}>
            <Text style={[typography.labelMd, styles.label]}>Shop Name</Text>
            <TextInput
              value={shopName}
              onChangeText={setShopName}
              placeholder="e.g. Sharma Kirana Mart"
              placeholderTextColor={palette.onSurfaceVariant}
              style={styles.input}
            />
          </View>
          <View style={styles.fieldGroup}>
            <Text style={[typography.labelMd, styles.label]}>Shop Area / Locality</Text>
            <TextInput
              value={zone}
              onChangeText={setZone}
              placeholder="e.g. Indiranagar"
              placeholderTextColor={palette.onSurfaceVariant}
              style={styles.input}
            />
          </View>
        </>
      ) : null}

      {session.role === 'delivery' ? (
        <>
          <View style={styles.fieldGroup}>
            <Text style={[typography.labelMd, styles.label]}>Service Zone</Text>
            <TextInput
              value={zone}
              onChangeText={setZone}
              placeholder="e.g. Indiranagar"
              placeholderTextColor={palette.onSurfaceVariant}
              style={styles.input}
            />
          </View>
          <View style={styles.rowFields}>
            <View style={[styles.fieldGroup, styles.halfField]}>
              <Text style={[typography.labelMd, styles.label]}>Vehicle Type</Text>
              <TextInput
                value={vehicleType}
                onChangeText={setVehicleType}
                placeholder="Two-Wheeler"
                placeholderTextColor={palette.onSurfaceVariant}
                style={styles.input}
              />
            </View>
            <View style={[styles.fieldGroup, styles.halfField]}>
              <Text style={[typography.labelMd, styles.label]}>Vehicle Number</Text>
              <TextInput
                value={vehicleNumber}
                onChangeText={setVehicleNumber}
                placeholder="KA-03-AB-1234"
                placeholderTextColor={palette.onSurfaceVariant}
                style={styles.input}
                autoCapitalize="characters"
              />
            </View>
          </View>
        </>
      ) : null}

      {session.role === 'building-admin' ? (
        <View style={styles.fieldGroup}>
          <Text style={[typography.labelMd, styles.label]}>Society Designation</Text>
          <TextInput
            value={designation}
            onChangeText={setDesignation}
            placeholder="e.g. Secretary / President"
            placeholderTextColor={palette.onSurfaceVariant}
            style={styles.input}
          />
        </View>
      ) : null}

      <View style={styles.actionsRow}>
        <View style={styles.actionItem}>
          <ActionButton label="Cancel" variant="neutral" onPress={onClose} />
        </View>
        <View style={styles.actionItem}>
          <ActionButton
            label={isSaving ? 'Saving...' : 'Save Changes'}
            variant="primary"
            disabled={isSaving}
            onPress={() => {
              void handleSave();
            }}
          />
        </View>
      </View>
    </View>
  );
}

export function EditProfileSheet({ visible, onClose, onSaved }: EditProfileSheetProps) {
  const session = useSessionStore((state) => state.session);
  if (!session) return null;

  return (
    <BottomSheetModal
      visible={visible}
      title="Edit My Profile"
      subtitle={ROLE_SUBTITLE[session.role]}
      onClose={onClose}
    >
      {visible ? (
        <EditProfileForm session={session} onClose={onClose} onSaved={onSaved} />
      ) : null}
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  formContainer: {
    gap: spacing.gutterMd,
  },
  errorBanner: {
    backgroundColor: palette.errorContainer,
    borderRadius: radii.md,
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: spacing.gutterSm,
  },
  errorText: {
    color: palette.error,
  },
  avatarSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterMd,
    backgroundColor: palette.surfaceContainerLow,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
  },
  avatarMetaCol: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },
  avatarSubtitle: {
    color: palette.onSurfaceVariant,
  },
  avatarActionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.gutterXs,
    marginTop: 2,
  },
  avatarPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.gutterSm,
    paddingVertical: 6,
    borderRadius: radii.full,
    backgroundColor: palette.primarySoft,
  },
  removeAvatarBtn: {
    backgroundColor: palette.errorContainer,
  },
  primaryText: {
    color: palette.primary,
  },
  rowFields: {
    flexDirection: 'row',
    gap: spacing.gutterSm,
  },
  halfField: {
    flex: 1,
  },
  fieldGroup: {
    gap: spacing.gutterXs,
  },
  label: {
    color: palette.onSurface,
  },
  input: {
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.md,
    backgroundColor: palette.surfaceContainerLow,
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: 11,
    color: palette.onSurface,
    fontFamily: 'Inter_500Medium',
    fontSize: 14,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: spacing.gutterSm,
    marginTop: spacing.gutterXs,
  },
  actionItem: {
    flex: 1,
  },
});
