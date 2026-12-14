import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { ActionButton } from '@/components/buttons/ActionButton';
import { StatusBadge } from '@/components/common/StatusBadge';
import { BottomSheetModal } from '@/components/modals/BottomSheetModal';
import { ContextualHeader } from '@/components/navigation/ContextualHeader';
import { appEnv } from '@/constants/env';
import { useBuildingAdminStore } from '@/store/buildingAdminStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';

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
  const [flatInput, setFlatInput] = useState('Flat 301');

  const handleSaveFloor = () => {
    if (floorInput.trim()) {
      addFloor(floorInput);
      setFloorModalOpen(false);
    }
  };

  const handleSaveFlat = () => {
    if (targetFloorIdForFlat && flatInput.trim()) {
      addFlat(targetFloorIdForFlat, flatInput);
      setTargetFloorIdForFlat(null);
    }
  };

  return (
    <View style={styles.screen}>
      <ContextualHeader
        title="Floors & Flats"
        subtitle={`${buildingName} • ${appEnv.useMockData ? 48 : totalFlatsCount} Flats`}
        onBack={() => router.back()}
        rightSlot={
          <ActionButton
            label="+ Add Floor"
            compact
            onPress={() => setFloorModalOpen(true)}
          />
        }
      />

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {floors.map((floor) => (
          <View key={floor.id} style={styles.floorSection}>
            <View style={styles.floorHeader}>
              <Text style={[typography.titleMd, styles.title]}>{floor.name}</Text>
              <Pressable
                onPress={() => {
                  setFlatInput(`Flat ${floors.indexOf(floor)}03`);
                  setTargetFloorIdForFlat(floor.id);
                }}
              >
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
                    <View>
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
      </ScrollView>

      <BottomSheetModal
        visible={floorModalOpen}
        title="Add Floor"
        subtitle={`Create a new floor under ${buildingName}`}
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
        subtitle="Assign a unit number for resident onboarding"
        onClose={() => setTargetFloorIdForFlat(null)}
      >
        <View style={styles.fieldGroup}>
          <Text style={[typography.labelMd, styles.title]}>Flat Number</Text>
          <TextInput
            value={flatInput}
            onChangeText={setFlatInput}
            placeholder="Flat 301"
            placeholderTextColor={palette.onSurfaceVariant}
            style={[typography.bodyMd, styles.input]}
          />
        </View>
        <ActionButton label="Add Flat" onPress={handleSaveFlat} />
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
