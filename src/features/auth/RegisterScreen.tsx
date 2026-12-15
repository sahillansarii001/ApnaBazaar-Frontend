import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { type ComponentRef, useRef, useState } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { z } from 'zod';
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
import { ContextualHeader } from '@/components/navigation/ContextualHeader';
import { appEnv } from '@/constants/env';
import {
  isPartnerApprovalPending,
  resolvePostAuthRoute,
} from '@/constants/roleRoutes';
import { DeliveryDigiLockerCard } from '@/features/auth/components/DeliveryDigiLockerCard';
import {
  DeliveryVehicleFields,
  type DeliveryVehicleDraft,
  type DeliveryVehicleErrors,
  EMPTY_DELIVERY_VEHICLE_DRAFT,
  resolveDeliveryVehicleType,
  validateDeliveryVehicleDraft,
} from '@/features/auth/components/DeliveryVehicleFields';
import {
  BuildingAdminFields,
  type BuildingDraftErrors,
  type BuildingSignupDraft,
  EMPTY_BUILDING_SIGNUP_DRAFT,
  resolveBuildingDesignation,
  validateBuildingSignupDraft,
} from '@/features/auth/components/BuildingAdminFields';
import { DualOtpVerificationStep } from '@/features/auth/components/DualOtpVerificationStep';
import { SetPasswordStep } from '@/features/auth/components/SetPasswordStep';
import { VendorShopFields } from '@/features/auth/components/VendorShopFields';
import { authService } from '@/services/authService';
import { useSessionStore } from '@/store/sessionStore';
import type {
  DigiLockerVerifiedResult,
  SignupOtpRequestResponse,
} from '@/types/api';
import type { UserSession } from '@/types/domain';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { SelectedShopImage } from '@/utils/shopImagePicker';

type SignupStep = 'details' | 'otp' | 'password';

const accountRegistrationSchema = z.object({
  firstName: z.string().trim().min(1, 'Enter your first name').max(60),
  lastName: z.string().trim().min(1, 'Enter your last name').max(60),
  shopName: z.string().trim().max(160).optional(),
  phone: z
    .string()
    .trim()
    .refine(
      (value) => value.replace(/\D/g, '').length >= 10,
      'Enter a valid 10-digit mobile number'
    ),
  email: z.string().trim().email('Enter a valid email address'),
  role: z.enum(['customer', 'vendor', 'delivery', 'building-admin']),
});

type AccountRegistrationValues = z.infer<typeof accountRegistrationSchema>;

const SELECTABLE_ROLES: {
  id: AccountRegistrationValues['role'];
  label: string;
}[] = [
  { id: 'customer', label: 'Customer' },
  { id: 'vendor', label: 'Vendor' },
  { id: 'delivery', label: 'Delivery' },
  { id: 'building-admin', label: 'Building Admin' },
];

export function RegisterScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const registerAccount = useSessionStore((state) => state.registerAccount);
  const pendingAuthAction = useSessionStore((state) => state.pendingAuthAction);
  const clearPendingAuthAction = useSessionStore((state) => state.clearPendingAuthAction);
  const isAuthenticating = useSessionStore((state) => state.isAuthenticating);
  const authError = useSessionStore((state) => state.authError);
  const clearAuthError = useSessionStore((state) => state.clearAuthError);

  const [onboardingStep, setOnboardingStep] = useState<SignupStep>('details');
  const [includeAddress, setIncludeAddress] = useState(true);
  const [addressDraft, setAddressDraft] = useState<AddressFormDraft>(EMPTY_ADDRESS_DRAFT);
  const [addressErrors, setAddressErrors] = useState<AddressDraftErrors>({});
  const [mapLink, setMapLink] = useState('');
  const [mapLinkError, setMapLinkError] = useState<string | undefined>(undefined);
  const [shopImage, setShopImage] = useState<SelectedShopImage | null>(null);
  const [digiLockerResult, setDigiLockerResult] =
    useState<DigiLockerVerifiedResult | null>(null);
  const [digiLockerError, setDigiLockerError] = useState<string | undefined>(undefined);
  const [vehicleDraft, setVehicleDraft] = useState<DeliveryVehicleDraft>(
    EMPTY_DELIVERY_VEHICLE_DRAFT
  );
  const [vehicleErrors, setVehicleErrors] = useState<DeliveryVehicleErrors>({});
  const [buildingDraft, setBuildingDraft] = useState<BuildingSignupDraft>(
    EMPTY_BUILDING_SIGNUP_DRAFT
  );
  const [buildingErrors, setBuildingErrors] = useState<BuildingDraftErrors>({});
  const [buildingImage, setBuildingImage] = useState<SelectedShopImage | null>(null);

  const [stepError, setStepError] = useState<string | null>(null);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [otpDispatchInfo, setOtpDispatchInfo] =
    useState<SignupOtpRequestResponse | null>(null);
  const [verificationToken, setVerificationToken] = useState<string | undefined>(
    undefined
  );
  const [phoneVerifiedOnSignup, setPhoneVerifiedOnSignup] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const lastNameRef = useRef<ComponentRef<typeof TextInput>>(null);
  const shopNameRef = useRef<ComponentRef<typeof TextInput>>(null);
  const phoneRef = useRef<ComponentRef<typeof TextInput>>(null);
  const emailRef = useRef<ComponentRef<typeof TextInput>>(null);

  const {
    control,
    handleSubmit,
    setValue,
    getValues,
    setError,
    formState: { errors },
  } = useForm<AccountRegistrationValues>({
    resolver: zodResolver(accountRegistrationSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      shopName: '',
      phone: '',
      email: '',
      role: 'customer',
    },
  });

  const selectedRole = useWatch({ control, name: 'role' });
  const watchedFirstName = useWatch({ control, name: 'firstName' });
  const watchedLastName = useWatch({ control, name: 'lastName' });
  const watchedPhone = useWatch({ control, name: 'phone' });
  const watchedEmail = useWatch({ control, name: 'email' });

  const completeNavigationAfterRegister = (createdSession: UserSession) => {
    if (
      createdSession.role === 'customer' &&
      !isPartnerApprovalPending(createdSession) &&
      pendingAuthAction?.redirectRoute
    ) {
      const destination = pendingAuthAction.redirectRoute;
      if (!pendingAuthAction.autoOpenCheckout) {
        clearPendingAuthAction();
      }
      router.replace(destination);
      return;
    }
    clearPendingAuthAction();
    router.replace(resolvePostAuthRoute(createdSession));
  };

  const requestBothSignupOtps = async (values: AccountRegistrationValues) => {
    setStepError(null);
    clearAuthError();
    setIsSendingOtp(true);
    try {
      if (appEnv.useMockData) {
        setOtpDispatchInfo({
          phone: `+91${values.phone.replace(/\D/g, '').slice(-10)}`,
          email: values.email.trim().toLowerCase(),
          expiresInSeconds: 600,
          phoneVerificationRequired: false,
          whatsappDispatched: false,
          emailDispatched: false,
          devOtpHints: { emailOtp: '654321' },
        });
        setOnboardingStep('otp');
        return;
      }

      const otpResponse = await authService.requestSignupOtps({
        phone: values.phone.trim(),
        email: values.email.trim().toLowerCase(),
        firstName: values.firstName.trim(),
      });
      setOtpDispatchInfo(otpResponse);
      setOnboardingStep('otp');
    } catch (error) {
      setStepError(
        error instanceof Error
          ? error.message
          : 'Unable to send OTP verification codes.'
      );
    } finally {
      setIsSendingOtp(false);
    }
  };

  const handlePrimaryDetailsSubmit = async (formValues: AccountRegistrationValues) => {
    setStepError(null);
    clearAuthError();

    if (formValues.role === 'customer') {
      if (includeAddress) {
        const validationErrors = validateAddressDraft(addressDraft, { requireTag: true });
        setAddressErrors(validationErrors);
        if (Object.keys(validationErrors).length > 0) {
          return;
        }
      } else {
        setAddressErrors({});
      }

      await requestBothSignupOtps(formValues);
      return;
    }

    if (formValues.role === 'vendor') {
      if (!formValues.shopName || formValues.shopName.trim().length < 2) {
        setError('shopName', {
          type: 'manual',
          message: 'Enter your shop name',
        });
        return;
      }

      const validationErrors = validateAddressDraft(addressDraft, { requireTag: false });
      setAddressErrors(validationErrors);

      const trimmedMapLink = mapLink.trim();
      const mapUrlValid = /^https?:\/\/.+/.test(trimmedMapLink);
      setMapLinkError(
        mapUrlValid
          ? undefined
          : 'Enter or generate a valid Google Maps link (https://...)'
      );

      if (Object.keys(validationErrors).length > 0 || !mapUrlValid) {
        return;
      }

      await requestBothSignupOtps(formValues);
      return;
    }

    if (formValues.role === 'delivery') {
      const nextVehicleErrors = validateDeliveryVehicleDraft(vehicleDraft);
      setVehicleErrors(nextVehicleErrors);

      const hasDigiLocker = Boolean(digiLockerResult?.digiLockerVerificationToken);
      setDigiLockerError(
        hasDigiLocker
          ? undefined
          : 'Verify your Aadhaar card through DigiLocker before OTP verification'
      );

      if (!hasDigiLocker || Object.keys(nextVehicleErrors).length > 0) {
        return;
      }

      await requestBothSignupOtps(formValues);
      return;
    }

    const nextBuildingErrors = validateBuildingSignupDraft(buildingDraft);
    setBuildingErrors(nextBuildingErrors);
    const validationErrors = validateAddressDraft(addressDraft, {
      requireTag: false,
      requireFlat: false,
      requireBuilding: false,
    });
    setAddressErrors(validationErrors);
    if (
      Object.keys(nextBuildingErrors).length > 0 ||
      Object.keys(validationErrors).length > 0
    ) {
      return;
    }

    await requestBothSignupOtps(formValues);
  };

  const handleVerifyBothOtps = async (codes: {
    phoneOtp?: string;
    emailOtp: string;
  }) => {
    const values = getValues();
    setStepError(null);
    clearAuthError();
    setIsVerifyingOtp(true);
    try {
      if (appEnv.useMockData) {
        if (otpDispatchInfo?.phoneVerificationRequired && codes.phoneOtp !== '123456') {
          throw new Error('Enter dev WhatsApp OTP 123456');
        }
        if (codes.emailOtp !== '654321') {
          throw new Error('Enter dev Email OTP 654321');
        }
        setPhoneVerifiedOnSignup(Boolean(otpDispatchInfo?.phoneVerificationRequired));
        setVerificationToken('mock-verified-token');
        setOnboardingStep('password');
        return;
      }

      const verified = await authService.verifySignupOtps({
        phone: values.phone.trim(),
        email: values.email.trim().toLowerCase(),
        ...(codes.phoneOtp ? { phoneOtp: codes.phoneOtp } : {}),
        emailOtp: codes.emailOtp,
      });
      setPhoneVerifiedOnSignup(Boolean(verified.phoneVerified));
      setVerificationToken(verified.registrationVerificationToken);
      setOnboardingStep('password');
    } catch (error) {
      setStepError(
        error instanceof Error ? error.message : 'Unable to verify OTP code.'
      );
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  const handleCompleteVerifiedSignup = async (passwords: {
    password: string;
    confirmPassword: string;
  }) => {
    const values = getValues();
    setStepError(null);
    clearAuthError();
    const parsedTotalFloors = Number.parseInt(buildingDraft.totalFloors.trim(), 10);
    const parsedTotalFlats = Number.parseInt(buildingDraft.totalFlats.trim(), 10);
    try {
      const created = await registerAccount({
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        fullName: `${values.firstName.trim()} ${values.lastName.trim()}`.trim(),
        phone: values.phone.trim(),
        email: values.email.trim().toLowerCase(),
        password: passwords.password,
        confirmPassword: passwords.confirmPassword,
        role: values.role,
        registrationVerificationToken: verificationToken,
        ...(values.role === 'vendor'
          ? {
              shopName: values.shopName?.trim(),
              address: {
                ...buildAddressPayload(addressDraft),
                label: 'Shop',
              },
              mapLink: mapLink.trim(),
              ...(shopImage ? { shopImage: shopImage.dataUrl } : {}),
            }
          : values.role === 'delivery'
            ? {
                digiLockerVerificationToken: digiLockerResult?.digiLockerVerificationToken,
                vehicleType: resolveDeliveryVehicleType(vehicleDraft),
                ...(vehicleDraft.vehicleTypePreset !== 'Bicycle' &&
                vehicleDraft.vehicleNumber.trim()
                  ? { vehicleNumber: vehicleDraft.vehicleNumber.trim().toUpperCase() }
                  : {}),
                ...(vehicleDraft.serviceZone.trim()
                  ? { zone: vehicleDraft.serviceZone.trim() }
                  : {}),
              }
            : values.role === 'building-admin'
              ? {
                  buildingName: buildingDraft.buildingName.trim(),
                  societyFullName: buildingDraft.societyFullName.trim(),
                  designation: resolveBuildingDesignation(buildingDraft),
                  ...(Number.isFinite(parsedTotalFloors) && parsedTotalFloors >= 1
                    ? { totalFloors: parsedTotalFloors }
                    : {}),
                  ...(Number.isFinite(parsedTotalFlats) && parsedTotalFlats >= 1
                    ? { totalFlats: parsedTotalFlats }
                    : {}),
                  address: {
                    ...buildAddressPayload(addressDraft),
                    label: 'Society',
                    buildingName: buildingDraft.buildingName.trim(),
                  },
                  ...(buildingImage ? { buildingImage: buildingImage.dataUrl } : {}),
                }
              : includeAddress
                ? { address: buildAddressPayload(addressDraft) }
                : {}),
      });
      completeNavigationAfterRegister(created);
    } catch (error) {
      setStepError(
        error instanceof Error ? error.message : 'Unable to create your account.'
      );
    }
  };

  const handleHeaderBack = () => {
    setStepError(null);
    clearAuthError();
    if (onboardingStep === 'password') {
      setOnboardingStep('otp');
      return;
    }
    if (onboardingStep === 'otp') {
      setOnboardingStep('details');
      return;
    }
    router.back();
  };

  const requiresPhoneOtp = Boolean(otpDispatchInfo?.phoneVerificationRequired);

  const headerTitle =
    onboardingStep === 'otp'
      ? requiresPhoneOtp
        ? 'Verify WhatsApp & Email'
        : 'Verify Email'
      : onboardingStep === 'password'
        ? 'Create Password'
        : 'Create Account';

  const headerSubtitle =
    onboardingStep === 'otp'
      ? requiresPhoneOtp
        ? 'Confirm both 6-digit codes'
        : 'Confirm your 6-digit email OTP'
      : onboardingStep === 'password'
        ? selectedRole === 'vendor'
          ? 'Secure your new vendor shop account'
          : selectedRole === 'delivery'
            ? 'Secure your new delivery partner account'
            : selectedRole === 'building-admin'
              ? 'Secure your new building admin account'
              : 'Secure your new customer account'
        : 'Join your neighbourhood bazaar';

  const combinedErrorBanner = stepError ?? authError;

  return (
    <View style={styles.screenContainer}>
      <ContextualHeader
        title={headerTitle}
        subtitle={headerSubtitle}
        onBack={handleHeaderBack}
      />

      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom + 24, 32) },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {onboardingStep === 'otp' ? (
          <DualOtpVerificationStep
            phone={watchedPhone}
            email={watchedEmail}
            phoneVerificationRequired={requiresPhoneOtp}
            whatsappDispatched={Boolean(otpDispatchInfo?.whatsappDispatched)}
            emailDispatched={Boolean(otpDispatchInfo?.emailDispatched)}
            devOtpHints={otpDispatchInfo?.devOtpHints}
            isSubmitting={isVerifyingOtp}
            isResending={isSendingOtp}
            serverError={combinedErrorBanner}
            onEditDetails={() => {
              setStepError(null);
              clearAuthError();
              setOnboardingStep('details');
            }}
            onResendOtps={async () => {
              await requestBothSignupOtps(getValues());
            }}
            onVerifyOtps={handleVerifyBothOtps}
          />
        ) : null}

        {onboardingStep === 'password' ? (
          <SetPasswordStep
            customerName={watchedFirstName.trim()}
            phoneVerified={phoneVerifiedOnSignup}
            isSubmitting={isAuthenticating}
            serverError={combinedErrorBanner}
            onCreateAccount={handleCompleteVerifiedSignup}
          />
        ) : null}

        {onboardingStep === 'details' ? (
          <View style={styles.formCard}>
            <View style={styles.topMetaRow}>
              <Text style={[typography.labelMd, styles.fieldLabel]}>Account Role</Text>
              <StatusBadge label="Step 1 of 3" tone="soft" />
            </View>

            <View style={styles.roleChipsGrid}>
              {SELECTABLE_ROLES.map((roleOption) => {
                const isSelected = selectedRole === roleOption.id;
                return (
                  <Pressable
                    key={roleOption.id}
                    onPress={() => {
                      clearAuthError();
                      setStepError(null);
                      setAddressErrors({});
                      setMapLinkError(undefined);
                      setDigiLockerError(undefined);
                      setBuildingErrors({});
                      setOnboardingStep('details');
                      setValue('role', roleOption.id);
                    }}
                    style={[styles.roleChip, isSelected && styles.roleChipSelected]}
                  >
                    <Text
                      style={[
                        typography.labelMd,
                        {
                          color: isSelected
                            ? palette.onPrimary
                            : palette.onSurfaceVariant,
                        },
                      ]}
                    >
                      {roleOption.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.nameRow}>
              <View style={[styles.fieldGroup, styles.halfField]}>
                <Text style={[typography.labelMd, styles.fieldLabel]}>First Name *</Text>
                <Controller
                  control={control}
                  name="firstName"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                      value={value}
                      onFocus={() => setFocusedField('firstName')}
                      onBlur={() => {
                        setFocusedField((prev) => (prev === 'firstName' ? null : prev));
                        onBlur();
                      }}
                      onChangeText={(nextValue) => {
                        setStepError(null);
                        onChange(nextValue);
                      }}
                      returnKeyType="next"
                      submitBehavior="submit"
                      onSubmitEditing={() => lastNameRef.current?.focus()}
                      placeholder="Sahil"
                      placeholderTextColor={palette.onSurfaceVariant}
                      style={[
                        typography.bodyMd,
                        styles.textInput,
                        focusedField === 'firstName' && styles.textInputFocused,
                      ]}
                    />
                  )}
                />
                {errors.firstName ? (
                  <Text style={[typography.bodySm, styles.errorText]}>
                    {errors.firstName.message}
                  </Text>
                ) : null}
              </View>

              <View style={[styles.fieldGroup, styles.halfField]}>
                <Text style={[typography.labelMd, styles.fieldLabel]}>Last Name *</Text>
                <Controller
                  control={control}
                  name="lastName"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                      ref={lastNameRef}
                      value={value}
                      onFocus={() => setFocusedField('lastName')}
                      onBlur={() => {
                        setFocusedField((prev) => (prev === 'lastName' ? null : prev));
                        onBlur();
                      }}
                      onChangeText={(nextValue) => {
                        setStepError(null);
                        onChange(nextValue);
                      }}
                      returnKeyType="next"
                      submitBehavior="submit"
                      onSubmitEditing={() =>
                        selectedRole === 'vendor'
                          ? shopNameRef.current?.focus()
                          : phoneRef.current?.focus()
                      }
                      placeholder="Ansari"
                      placeholderTextColor={palette.onSurfaceVariant}
                      style={[
                        typography.bodyMd,
                        styles.textInput,
                        focusedField === 'lastName' && styles.textInputFocused,
                      ]}
                    />
                  )}
                />
                {errors.lastName ? (
                  <Text style={[typography.bodySm, styles.errorText]}>
                    {errors.lastName.message}
                  </Text>
                ) : null}
              </View>
            </View>

            {selectedRole === 'vendor' ? (
              <View style={styles.fieldGroup}>
                <Text style={[typography.labelMd, styles.fieldLabel]}>Shop Name *</Text>
                <Controller
                  control={control}
                  name="shopName"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                      ref={shopNameRef}
                      value={value}
                      onFocus={() => setFocusedField('shopName')}
                      onBlur={() => {
                        setFocusedField((prev) => (prev === 'shopName' ? null : prev));
                        onBlur();
                      }}
                      onChangeText={(nextValue) => {
                        setStepError(null);
                        onChange(nextValue);
                      }}
                      returnKeyType="next"
                      submitBehavior="submit"
                      onSubmitEditing={() => phoneRef.current?.focus()}
                      placeholder="Sharma Fresh Grocery"
                      placeholderTextColor={palette.onSurfaceVariant}
                      style={[
                        typography.bodyMd,
                        styles.textInput,
                        focusedField === 'shopName' && styles.textInputFocused,
                      ]}
                    />
                  )}
                />
                {errors.shopName ? (
                  <Text style={[typography.bodySm, styles.errorText]}>
                    {errors.shopName.message}
                  </Text>
                ) : null}
              </View>
            ) : null}

            <View style={styles.fieldGroup}>
              <Text style={[typography.labelMd, styles.fieldLabel]}>Phone Number *</Text>
              <Controller
                control={control}
                name="phone"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    ref={phoneRef}
                    value={value}
                    onFocus={() => setFocusedField('phone')}
                    onBlur={() => {
                      setFocusedField((prev) => (prev === 'phone' ? null : prev));
                      onBlur();
                    }}
                    onChangeText={(nextValue) => {
                      setStepError(null);
                      onChange(nextValue);
                    }}
                    keyboardType="phone-pad"
                    returnKeyType="next"
                    submitBehavior="submit"
                    onSubmitEditing={() => emailRef.current?.focus()}
                    placeholder="9845012345"
                    placeholderTextColor={palette.onSurfaceVariant}
                    style={[
                      typography.bodyMd,
                      styles.textInput,
                      focusedField === 'phone' && styles.textInputFocused,
                    ]}
                  />
                )}
              />
              {errors.phone ? (
                <Text style={[typography.bodySm, styles.errorText]}>
                  {errors.phone.message}
                </Text>
              ) : null}
            </View>

            <View style={styles.fieldGroup}>
              <Text style={[typography.labelMd, styles.fieldLabel]}>Email Address *</Text>
              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, onBlur, value } }) => (
                  <TextInput
                    ref={emailRef}
                    value={value}
                    onFocus={() => setFocusedField('email')}
                    onBlur={() => {
                      setFocusedField((prev) => (prev === 'email' ? null : prev));
                      onBlur();
                    }}
                    onChangeText={(nextValue) => {
                      setStepError(null);
                      onChange(nextValue);
                    }}
                    autoCapitalize="none"
                    autoCorrect={false}
                    keyboardType="email-address"
                    placeholder="name@example.com"
                    placeholderTextColor={palette.onSurfaceVariant}
                    style={[
                      typography.bodyMd,
                      styles.textInput,
                      focusedField === 'email' && styles.textInputFocused,
                    ]}
                  />
                )}
              />
              {errors.email ? (
                <Text style={[typography.bodySm, styles.errorText]}>
                  {errors.email.message}
                </Text>
              ) : null}
            </View>

            {selectedRole === 'customer' ? (
              <View style={styles.addressSection}>
                <View style={styles.addressSectionHeader}>
                  <View style={styles.addressHeadingBlock}>
                    <Text style={[typography.titleMd, styles.fieldLabel]}>
                      Delivery Address
                    </Text>
                    <Text style={[typography.bodySm, styles.mutedText]}>
                      Optional — you can also add this before checkout
                    </Text>
                  </View>
                  <Pressable
                    onPress={() => {
                      setIncludeAddress((prev) => !prev);
                      setAddressErrors({});
                    }}
                    accessibilityRole="button"
                    style={[
                      styles.addressTogglePill,
                      includeAddress && styles.addressTogglePillActive,
                    ]}
                  >
                    <Text
                      style={[
                        typography.labelSm,
                        {
                          color: includeAddress
                            ? palette.onSurfaceVariant
                            : palette.primary,
                        },
                      ]}
                    >
                      {includeAddress ? 'Skip for now' : '+ Add Address'}
                    </Text>
                  </Pressable>
                </View>

                {includeAddress ? (
                  <DeliveryAddressFields
                    value={addressDraft}
                    errors={addressErrors}
                    onChange={(nextDraft) => {
                      setAddressDraft(nextDraft);
                      setAddressErrors({});
                    }}
                  />
                ) : (
                  <View style={styles.skippedNoticeBox}>
                    <AppIcon name="info" size={16} color={palette.primary} />
                    <Text style={[typography.bodySm, styles.skippedNoticeText]}>
                      Delivery address skipped. You will be asked to add one before
                      checkout.
                    </Text>
                  </View>
                )}
              </View>
            ) : selectedRole === 'vendor' ? (
              <VendorShopFields
                addressDraft={addressDraft}
                addressErrors={addressErrors}
                onChangeAddress={(nextDraft) => {
                  setAddressDraft(nextDraft);
                  setAddressErrors({});
                }}
                mapLink={mapLink}
                mapLinkError={mapLinkError}
                onChangeMapLink={(nextUrl) => {
                  setMapLink(nextUrl);
                  setMapLinkError(undefined);
                }}
                shopImage={shopImage}
                onChangeShopImage={setShopImage}
              />
            ) : selectedRole === 'delivery' ? (
              <>
                <DeliveryDigiLockerCard
                  applicantName={`${watchedFirstName} ${watchedLastName}`.trim()}
                  verifiedResult={digiLockerResult}
                  errorText={digiLockerError}
                  onVerified={(result) => {
                    setDigiLockerError(undefined);
                    setDigiLockerResult(result);
                  }}
                />
                <DeliveryVehicleFields
                  draft={vehicleDraft}
                  errors={vehicleErrors}
                  onChange={(updater) => {
                    setVehicleDraft(updater);
                    setVehicleErrors({});
                  }}
                />
              </>
            ) : (
              <BuildingAdminFields
                buildingDraft={buildingDraft}
                buildingErrors={buildingErrors}
                onChangeBuilding={(updater) => {
                  setBuildingDraft(updater);
                  setBuildingErrors({});
                }}
                addressDraft={addressDraft}
                addressErrors={addressErrors}
                onChangeAddress={(updater) => {
                  setAddressDraft(updater);
                  setAddressErrors({});
                }}
                buildingImage={buildingImage}
                onChangeBuildingImage={setBuildingImage}
              />
            )}

            {combinedErrorBanner ? (
              <View style={styles.errorBanner}>
                <Text style={[typography.bodySm, styles.errorBannerText]}>
                  {combinedErrorBanner}
                </Text>
              </View>
            ) : null}

            <ActionButton
              label="Continue & Verify Email"
              icon="arrow_forward"
              loading={isSendingOtp || isAuthenticating}
              onPress={handleSubmit(handlePrimaryDetailsSubmit)}
            />
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screenContainer: {
    flex: 1,
    backgroundColor: palette.background,
  },
  scrollContent: {
    padding: spacing.pageMargin,
    gap: spacing.gutterLg,
  },
  formCard: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterLg,
    gap: spacing.gutterMd,
    ...cardElevation,
  },
  topMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  roleChipsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.gutterSm,
  },
  roleChip: {
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: spacing.gutterSm,
    borderRadius: radii.full,
    backgroundColor: palette.background,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
  },
  roleChipSelected: {
    backgroundColor: palette.primary,
    borderColor: palette.primary,
  },
  nameRow: {
    flexDirection: 'row',
    gap: spacing.gutterSm,
    alignItems: 'flex-start',
  },
  halfField: {
    flex: 1,
    minWidth: 0,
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
  addressSection: {
    paddingTop: spacing.gutterSm,
    borderTopWidth: 1,
    borderTopColor: palette.outlineVariant,
    gap: spacing.gutterMd,
  },
  addressSectionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  addressHeadingBlock: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  addressTogglePill: {
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: 6,
    borderRadius: radii.full,
    backgroundColor: palette.primarySoft,
    flexShrink: 0,
  },
  addressTogglePillActive: {
    backgroundColor: palette.surfaceContainer,
  },
  skippedNoticeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
    backgroundColor: palette.surfaceContainerLow,
    borderRadius: radii.md,
    padding: spacing.gutterMd,
  },
  skippedNoticeText: {
    flex: 1,
    color: palette.onSurfaceVariant,
  },
  errorText: {
    color: palette.error,
  },
  errorBanner: {
    backgroundColor: palette.errorContainer,
    borderRadius: radii.md,
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: spacing.gutterSm,
  },
  errorBannerText: {
    color: palette.onErrorContainer,
  },
});
