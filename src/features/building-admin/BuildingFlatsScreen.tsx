import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { ActionButton } from '@/components/buttons/ActionButton';
import { StatusBadge } from '@/components/common/StatusBadge';
import { FilterChipRow } from '@/components/forms/FilterChipRow';
import { BottomSheetModal } from '@/components/modals/BottomSheetModal';
import { ContextualHeader } from '@/components/navigation/ContextualHeader';
import { useBuildingAdminStore } from '@/store/buildingAdminStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { BuildingFloor } from '@/types/domain';
import { RefreshableScrollView } from '@/components/common/RefreshableScrollView';
import { useWorkspaceRefresh } from '@/hooks/useWorkspaceRefresh';

const OCCUPANCY_TYPE_OPTIONS = [
  { id: 'Owner', label: 'Owner' },
  { id: 'Renter', label: 'Renter / Tenant' },
  { id: 'Vacant', label: 'Vacant' },
];

export function BuildingFlatsScreen() {
  const router = useRouter();
  const buildingName = useBuildingAdminStore((state) => state.buildingName);
  const totalFlatsCount = useBuildingAdminStore((state) => state.totalFlatsCount);
  const floors = useBuildingAdminStore((state) => state.floors);
  const addFloor = useBuildingAdminStore((state) => state.addFloor);
  const addFlat = useBuildingAdminStore((state) => state.addFlat);

  const [floorModalOpen, setFloorModalOpen] = useState(false);
  const [floorInput, setFloorInput] = useState('Third Floor');
  const [targetFloorIdForFlat, setTargetFloorIdForFlat] = useState<string | null>(null);

  const [flatNumberInput, setFlatNumberInput] = useState('Flat 301');
  const [occupancyTypeInput, setOccupancyTypeInput] = useState<'Owner' | 'Renter' | 'Vacant'>('Owner');
  const [residentNameInput, setResidentNameInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');

  const handleOpenAddFlat = (floor: BuildingFloor, index: number) => {
    setFlatNumberInput(`Flat ${index}0${floor.flats.length + 1}`);
    setOccupancyTypeInput('Owner');
    setResidentNameInput('');
    setPhoneInput('');
    setTargetFloorIdForFlat(floor.id);
  };

  const handleSaveFloor = () => {
    if (floorInput.trim()) {
      addFloor(floorInput);
      setFloorModalOpen(false);
    }
  };

  const handleSaveFlat = () => {
    if (targetFloorIdForFlat && flatNumberInput.trim()) {
      addFlat(
        targetFloorIdForFlat,
        flatNumberInput.trim(),
        residentNameInput.trim(),
        occupancyTypeInput,
        phoneInput.trim()
      );
      setTargetFloorIdForFlat(null);
    }
  };

  const { refreshing, onRefresh, isLoading } = useWorkspaceRefresh();


  return (
    <View style={styles.screen}>
      <ContextualHeader
        title="Floors & Flats"
        subtitle={`${buildingName || 'Building'} • ${totalFlatsCount} ${totalFlatsCount === 1 ? 'Flat' : 'Flats'}`}
        onBack={() => router.back()}
        rightSlot={
          <ActionButton
            label="+ Add Floor"
            compact
            onPress={() => setFloorModalOpen(true)}
          />
        }
      />

      <RefreshableScrollView refreshing={refreshing} onRefresh={onRefresh} isLoading={isLoading}
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {floors.map((floor, floorIndex) => (
          <View key={floor.id} style={styles.floorSection}>
            <View style={styles.floorHeader}>
              <Text style={[typography.titleMd, styles.title]}>{floor.name}</Text>
              <Pressable onPress={() => handleOpenAddFlat(floor, floorIndex)}>
                <Text style={[typography.labelMd, styles.primaryText]}>+ Add Flat</Text>
              </Pressable>
            </View>

            <View style={styles.flatsCol}>
              {floor.flats.map((flat) => {
                const tone =
                  flat.status === 'Verified'
                    ? 'primary'
                    : flat.status === 'Pending'
                      ? 'accent'
                      : 'neutral';
                return (
                  <View key={flat.id} style={styles.flatCard}>
                    <View style={styles.flatInfoCol}>
                      <Text style={[typography.titleMd, styles.title]}>{flat.flatNumber}</Text>
                      <Text style={[typography.bodySm, styles.subtitle]}>
                        {flat.occupancyText}
                      </Text>
                    </View>
                    <StatusBadge label={flat.status} tone={tone} pill />
                  </View>
                );
              })}
            </View>
          </View>
        ))}
      </RefreshableScrollView>

      <BottomSheetModal
        visible={floorModalOpen}
        title="Add Floor"
        subtitle={`Create a new floor under ${buildingName || 'Building'}`}
        onClose={() => setFloorModalOpen(false)}
      >
        <View style={styles.fieldGroup}>
          <Text style={[typography.labelMd, styles.title]}>Floor Name</Text>
          <TextInput
            value={floorInput}
            onChangeText={setFloorInput}
            placeholder="Third Floor"
            placeholderTextColor={palette.onSurfaceVariant}
            style={[typography.bodyMd, styles.input]}
          />
        </View>
        <ActionButton label="Save Floor" onPress={handleSaveFloor} />
      </BottomSheetModal>

      <BottomSheetModal
        visible={Boolean(targetFloorIdForFlat)}
        title="Add Flat"
        subtitle="Assign unit number and occupant details"
        onClose={() => setTargetFloorIdForFlat(null)}
      >
        <View style={styles.modalFormContent}>
          <View style={styles.fieldGroup}>
            <Text style={[typography.labelMd, styles.title]}>Flat Number</Text>
            <TextInput
              value={flatNumberInput}
              onChangeText={setFlatNumberInput}
              placeholder="Flat 301"
              placeholderTextColor={palette.onSurfaceVariant}
              style={[typography.bodyMd, styles.input]}
            />
          </View>

          <View style={styles.fieldGroup}>
            <Text style={[typography.labelMd, styles.title]}>Resident Type</Text>
            <FilterChipRow
              options={OCCUPANCY_TYPE_OPTIONS}
              selectedId={occupancyTypeInput}
              onSelect={(id) => setOccupancyTypeInput(id as 'Owner' | 'Renter' | 'Vacant')}
              equalWidthGrid
            />
          </View>

          {occupancyTypeInput !== 'Vacant' ? (
            <>
              <View style={styles.fieldGroup}>
                <Text style={[typography.labelMd, styles.title]}>
                  {occupancyTypeInput === 'Owner' ? 'Owner Full Name' : 'Renter / Tenant Name'}
                </Text>
                <TextInput
                  value={residentNameInput}
                  onChangeText={setResidentNameInput}
                  placeholder={occupancyTypeInput === 'Owner' ? 'e.g. Sahil Verma' : 'e.g. Suresh Menon'}
                  placeholderTextColor={palette.onSurfaceVariant}
                  style={[typography.bodyMd, styles.input]}
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={[typography.labelMd, styles.title]}>Contact Phone Number</Text>
                <TextInput
                  value={phoneInput}
                  onChangeText={setPhoneInput}
                  keyboardType="phone-pad"
                  placeholder="e.g. 9845012345"
                  placeholderTextColor={palette.onSurfaceVariant}
                  style={[typography.bodyMd, styles.input]}
                />
              </View>
            </>
          ) : null}

          <ActionButton label="Add Flat" onPress={handleSaveFlat} />
        </View>
      </BottomSheetModal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.background,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.pageMargin,
    gap: spacing.gutterLg,
    paddingBottom: spacing.gutterXl,
  },
  floorSection: {
    gap: spacing.gutterSm,
  },
  floorHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    color: palette.onSurface,
  },
  subtitle: {
    color: palette.onSurfaceVariant,
  },
  primaryText: {
    color: palette.primary,
  },
  flatsCol: {
    gap: spacing.gutterSm,
  },
  flatCard: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
    ...cardElevation,
  },
  flatInfoCol: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  modalFormContent: {
    gap: spacing.gutterMd,
  },
  fieldGroup: {
    gap: spacing.gutterXs,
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
});
