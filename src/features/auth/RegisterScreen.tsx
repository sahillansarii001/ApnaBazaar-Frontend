import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { z } from 'zod';
import { ActionButton } from '@/components/buttons/ActionButton';
import { ContextualHeader } from '@/components/navigation/ContextualHeader';
import { ROLE_WORKSPACE_OPTIONS } from '@/features/auth/components/RoleWorkspaceList';
import { useSessionStore } from '@/store/sessionStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { UserRole } from '@/types/domain';

const accountRegistrationSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter your full name'),
  phone: z.string().trim().min(10, 'Enter a valid 10-digit mobile number'),
  buildingName: z.string().trim().min(2, 'Enter your apartment or shop name'),
  role: z.enum(['customer', 'vendor', 'delivery', 'super-admin', 'building-admin']),
});

type AccountRegistrationValues = z.infer<typeof accountRegistrationSchema>;

const SELECTABLE_ROLES: { id: UserRole; label: string }[] = [
  { id: 'customer', label: 'Customer' },
  { id: 'vendor', label: 'Vendor' },
  { id: 'delivery', label: 'Delivery' },
  { id: 'building-admin', label: 'Building Admin' },
];

export function RegisterScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const switchRole = useSessionStore((state) => state.switchRole);
  const setDeliveryAddress = useSessionStore((state) => state.setDeliveryAddress);

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<AccountRegistrationValues>({
    resolver: zodResolver(accountRegistrationSchema),
    defaultValues: {
      fullName: '',
      phone: '',
      buildingName: 'Green Park Residency',
      role: 'customer',
    },
  });

  const selectedRole = useWatch({ control, name: 'role' });

  const handleAccountRegistration = (formValues: AccountRegistrationValues) => {
    switchRole(formValues.role, formValues.fullName, `+91 ${formValues.phone}`);
    if (formValues.role === 'customer') {
      setDeliveryAddress(formValues.buildingName, 'Flat 402, Indiranagar, Bengaluru');
    }
    const matchingWorkspace = ROLE_WORKSPACE_OPTIONS.find(
      (workspace) => workspace.role === formValues.role
    );
    router.replace(matchingWorkspace?.entryRoute ?? '/(customer)');
  };

  return (
    <View style={styles.screenContainer}>
      <ContextualHeader
        title="Create Account"
        subtitle="Join your neighbourhood bazaar"
        onBack={() => router.back()}
      />
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom + 24, 32) },
        ]}
      >
        <View style={styles.formCard}>
          <Text style={[typography.labelMd, styles.fieldLabel]}>Account Role</Text>
          <View style={styles.roleChipsGrid}>
            {SELECTABLE_ROLES.map((roleOption) => {
              const isSelected = selectedRole === roleOption.id;
              return (
                <Pressable
                  key={roleOption.id}
                  onPress={() => setValue('role', roleOption.id)}
                  style={[styles.roleChip, isSelected && styles.roleChipSelected]}
                >
                  <Text
                    style={[
                      typography.labelMd,
                      { color: isSelected ? palette.onPrimary : palette.onSurfaceVariant },
                    ]}
                  >
                    {roleOption.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.fieldGroup}>
            <Text style={[typography.labelMd, styles.fieldLabel]}>Full Name</Text>
            <Controller
              control={control}
              name="fullName"
              render={({ field: { onChange, value } }) => (
                <TextInput
                  value={value}
                  onChangeText={onChange}
                  placeholder="Sahil Verma"
                  placeholderTextColor={palette.onSurfaceVariant}
                  style={[typography.bodyMd, styles.textInput]}
                />
              )}
            />
            {errors.fullName ? (
              <Text style={[typography.bodySm, styles.errorText]}>{errors.fullName.message}</Text>
            ) : null}
          </View>

          <View style={styles.fieldGroup}>
            <Text style={[typography.labelMd, styles.fieldLabel]}>Mobile Number</Text>
            <Controller
              control={control}
              name="phone"
              render={({ field: { onChange, value } }) => (
                <TextInput
                  value={value}
                  onChangeText={onChange}
                  keyboardType="phone-pad"
                  placeholder="9845012345"
                  placeholderTextColor={palette.onSurfaceVariant}
                  style={[typography.bodyMd, styles.textInput]}
                />
              )}
            />
            {errors.phone ? (
              <Text style={[typography.bodySm, styles.errorText]}>{errors.phone.message}</Text>
            ) : null}
          </View>

          <View style={styles.fieldGroup}>
            <Text style={[typography.labelMd, styles.fieldLabel]}>Building / Shop Name</Text>
            <Controller
              control={control}
              name="buildingName"
              render={({ field: { onChange, value } }) => (
                <TextInput
                  value={value}
                  onChangeText={onChange}
                  placeholder="Green Park Residency"
                  placeholderTextColor={palette.onSurfaceVariant}
                  style={[typography.bodyMd, styles.textInput]}
                />
              )}
            />
            {errors.buildingName ? (
              <Text style={[typography.bodySm, styles.errorText]}>
                {errors.buildingName.message}
              </Text>
            ) : null}
          </View>

          <ActionButton
            label="Create Account"
            onPress={handleSubmit(handleAccountRegistration)}
          />
        </View>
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
  fieldGroup: {
    gap: spacing.gutterXs,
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
    color: palette.onSurface,
  },
  errorText: {
    color: palette.error,
  },
});
