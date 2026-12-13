import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'expo-router';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { z } from 'zod';
import { ActionButton } from '@/components/ActionButton';
import { ContextualHeader } from '@/components/ScreenHeader';
import { useSessionStore } from '@/store/sessionStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { UserRole } from '@/types/domain';

const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter your full name'),
  phone: z.string().trim().min(10, 'Enter a valid 10-digit mobile number'),
  buildingName: z.string().trim().min(2, 'Enter your apartment or shop name'),
  role: z.enum(['customer', 'vendor', 'delivery', 'super-admin', 'building-admin']),
});

type RegisterValues = z.infer<typeof registerSchema>;

const ROLE_OPTIONS: { id: UserRole; label: string }[] = [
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
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: '',
      phone: '',
      buildingName: 'Green Park Residency',
      role: 'customer',
    },
  });

  const activeRole = useWatch({ control, name: 'role' });

  const onSubmit = (values: RegisterValues) => {
    switchRole(values.role, values.fullName, `+91 ${values.phone}`);
    if (values.role === 'customer') {
      setDeliveryAddress(values.buildingName, 'Flat 402, Indiranagar, Bengaluru');
      router.replace('/(customer)');
      return;
    }
    if (values.role === 'vendor') {
      router.replace('/(vendor)');
      return;
    }
    if (values.role === 'delivery') {
      router.replace('/(delivery)');
      return;
    }
    if (values.role === 'building-admin') {
      router.replace('/(building-admin)');
      return;
    }
    router.replace('/(super-admin)');
  };

  return (
    <View style={styles.container}>
      <ContextualHeader
        title="Create Account"
        subtitle="Join your neighbourhood bazaar"
        onBack={() => router.back()}
      />
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingBottom: Math.max(insets.bottom + 24, 32) },
        ]}
      >
        <View style={styles.card}>
          <Text style={[typography.labelMd, styles.label]}>Account Role</Text>
          <View style={styles.roleChips}>
            {ROLE_OPTIONS.map((opt) => {
              const selected = activeRole === opt.id;
              return (
                <Pressable
                  key={opt.id}
                  onPress={() => setValue('role', opt.id)}
                  style={[styles.roleChip, selected && styles.roleChipActive]}
                >
                  <Text
                    style={[
                      typography.labelMd,
                      { color: selected ? palette.onPrimary : palette.onSurfaceVariant },
                    ]}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.fieldGroup}>
            <Text style={[typography.labelMd, styles.label]}>Full Name</Text>
            <Controller
              control={control}
              name="fullName"
              render={({ field: { onChange, value } }) => (
                <TextInput
                  value={value}
                  onChangeText={onChange}
                  placeholder="Sahil Verma"
                  placeholderTextColor={palette.onSurfaceVariant}
                  style={[typography.bodyMd, styles.input]}
                />
              )}
            />
            {errors.fullName ? (
              <Text style={[typography.bodySm, styles.errorText]}>{errors.fullName.message}</Text>
            ) : null}
          </View>

          <View style={styles.fieldGroup}>
            <Text style={[typography.labelMd, styles.label]}>Mobile Number</Text>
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
                  style={[typography.bodyMd, styles.input]}
                />
              )}
            />
            {errors.phone ? (
              <Text style={[typography.bodySm, styles.errorText]}>{errors.phone.message}</Text>
            ) : null}
          </View>

          <View style={styles.fieldGroup}>
            <Text style={[typography.labelMd, styles.label]}>Building / Shop Name</Text>
            <Controller
              control={control}
              name="buildingName"
              render={({ field: { onChange, value } }) => (
                <TextInput
                  value={value}
                  onChangeText={onChange}
                  placeholder="Green Park Residency"
                  placeholderTextColor={palette.onSurfaceVariant}
                  style={[typography.bodyMd, styles.input]}
                />
              )}
            />
            {errors.buildingName ? (
              <Text style={[typography.bodySm, styles.errorText]}>
                {errors.buildingName.message}
              </Text>
            ) : null}
          </View>

          <ActionButton label="Create Account" onPress={handleSubmit(onSubmit)} />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: palette.background,
  },
  content: {
    padding: spacing.pageMargin,
    gap: spacing.gutterLg,
  },
  card: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterLg,
    gap: spacing.gutterMd,
    ...cardElevation,
  },
  roleChips: {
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
  roleChipActive: {
    backgroundColor: palette.primary,
    borderColor: palette.primary,
  },
  fieldGroup: {
    gap: spacing.gutterXs,
  },
  label: {
    color: palette.onSurface,
  },
  input: {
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
