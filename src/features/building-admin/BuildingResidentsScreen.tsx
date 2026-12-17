import { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ActionButton } from '@/components/buttons/ActionButton';
import { EmptyState } from '@/components/common/EmptyState';
import { StatusBadge } from '@/components/common/StatusBadge';
import { FilterChipRow } from '@/components/forms/FilterChipRow';
import { useBuildingAdminStore } from '@/store/buildingAdminStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import { RefreshableScrollView } from '@/components/common/RefreshableScrollView';
import { useWorkspaceRefresh } from '@/hooks/useWorkspaceRefresh';

export function BuildingResidentsScreen() {
  const insets = useSafeAreaInsets();
  const residents = useBuildingAdminStore((state) => state.residents);
  const approveResident = useBuildingAdminStore((state) => state.approveResident);
  const rejectResident = useBuildingAdminStore((state) => state.rejectResident);

  const [selectedFilter, setSelectedFilter] = useState<'all' | 'verified' | 'pending' | 'rejected'>('all');

  const pendingCount = residents.filter(
    (residentRequest) => residentRequest.status === 'pending'
  ).length;
  const verifiedCount = residents.filter(
    (residentRequest) => residentRequest.status === 'verified'
  ).length;
  const rejectedCount = residents.filter(
    (residentRequest) => residentRequest.status === 'rejected'
  ).length;

  const residentFilterOptions = [
    { id: 'all', label: `All (${residents.length})` },
    { id: 'verified', label: `Verified (${verifiedCount})` },
    { id: 'pending', label: `Pending (${pendingCount})` },
    { id: 'rejected', label: `Rejected (${rejectedCount})` },
  ];

  const matchingResidents = useMemo(() => {
    if (selectedFilter === 'all') return residents;
    return residents.filter((residentRequest) => residentRequest.status === selectedFilter);
  }, [residents, selectedFilter]);

  const { refreshing, onRefresh, isLoading } = useWorkspaceRefresh();


  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 10) }]}>
        <View style={styles.headerTop}>
          <View>
            <Text style={[typography.titleLg, styles.title]}>Residents</Text>
            <Text style={[typography.bodySm, typography.tabular, styles.subtitle]}>
              {verifiedCount} verified • {pendingCount} pending approval
            </Text>
          </View>
          <StatusBadge label={`${pendingCount} Pending`} tone="accent" pill />
        </View>

        <FilterChipRow
          options={residentFilterOptions}
          selectedId={selectedFilter}
          onSelect={(filterId) =>
            setSelectedFilter(filterId as 'all' | 'verified' | 'pending' | 'rejected')
          }
          equalWidthGrid
        />
      </View>

      <RefreshableScrollView refreshing={refreshing} onRefresh={onRefresh} isLoading={isLoading}
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {matchingResidents.length === 0 ? (
          <EmptyState
            icon="group"
            title="No residents in this tab"
            description="Pending approval requests and verified flat occupants appear in their respective tabs."
          />
        ) : (
          matchingResidents.map((resident) => {
            const isPending = resident.status === 'pending';
            const isVerified = resident.status === 'verified';

            if (isVerified && !resident.documentNote.includes('Rental')) {
              return (
                <View key={resident.id} style={styles.compactCard}>
                  <View style={styles.personLeft}>
                    <View style={[styles.avatar, { backgroundColor: palette.primaryContainer }]}>
                      <Text style={[typography.titleMd, { color: palette.onPrimaryContainer }]}>
                        {resident.initials}
                      </Text>
                    </View>
                    <View style={styles.personMeta}>
                      <Text style={[typography.titleMd, styles.title]} numberOfLines={1}>
                        {resident.fullName}
                      </Text>
                      <Text style={[typography.bodySm, styles.subtitle]}>
                        {resident.flatInfo}
                      </Text>
                    </View>
                  </View>
                  <StatusBadge label="Verified" tone="primary" pill />
                </View>
              );
            }

            return (
              <View key={resident.id} style={styles.card}>
                <View style={styles.topRow}>
                  <View style={styles.personLeft}>
                    <View
                      style={[
                        styles.avatar,
                        {
                          backgroundColor: isPending
                            ? palette.accentContainer
                            : isVerified
                              ? palette.primaryContainer
                              : palette.errorContainer,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          typography.titleMd,
                          {
                            color: isPending
                              ? palette.onAccentContainer
                              : isVerified
                                ? palette.onPrimaryContainer
                                : palette.onErrorContainer,
                          },
                        ]}
                      >
                        {resident.initials}
                      </Text>
                    </View>
                    <View style={styles.personMeta}>
                      <Text style={[typography.titleMd, styles.title]} numberOfLines={1}>
                        {resident.fullName}
                      </Text>
                      <Text style={[typography.bodySm, styles.subtitle]}>
                        {resident.flatInfo}
                      </Text>
                    </View>
                  </View>
                  <StatusBadge
                    label={
                      isPending ? 'Pending' : isVerified ? 'Verified' : 'Rejected'
                    }
                    tone={isPending ? 'accent' : isVerified ? 'primary' : 'error'}
                    pill
                  />
                </View>

                <View style={styles.docBox}>
                  <Text style={[typography.bodySm, typography.tabular, styles.subtitle]}>
                    {resident.maskedPhone}
                  </Text>
                  <Text
                    style={[
                      typography.labelSm,
                      {
                        color: resident.documentNote.includes('Rental')
                          ? palette.primary
                          : palette.onSurfaceVariant,
                      },
                    ]}
                  >
                    {resident.documentNote}
                  </Text>
                </View>

                {isPending ? (
                  <View style={styles.actionsRow}>
                    <ActionButton
                      label="Reject"
                      variant="destructive"
                      compact
                      onPress={() => rejectResident(resident.id)}
                      style={styles.flexBtn}
                    />
                    <ActionButton
                      label="Approve Resident"
                      compact
                      onPress={() => approveResident(resident.id)}
                      style={styles.flexBtn}
                    />
                  </View>
                ) : null}
              </View>
            );
          })
        )}
      </RefreshableScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: palette.background,
  },
  header: {
    backgroundColor: palette.surface,
    borderBottomWidth: 1,
    borderBottomColor: palette.outlineVariant,
    paddingHorizontal: spacing.pageMargin,
    paddingBottom: spacing.gutterMd,
    gap: spacing.gutterSm,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  title: {
    color: palette.onSurface,
  },
  subtitle: {
    color: palette.onSurfaceVariant,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: spacing.pageMargin,
    gap: spacing.gutterMd,
    paddingBottom: spacing.gutterXl,
  },
  card: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    gap: spacing.gutterMd,
    ...cardElevation,
  },
  compactCard: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
    ...cardElevation,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  personLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterMd,
    flex: 1,
    minWidth: 0,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: radii.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  personMeta: {
    flex: 1,
    minWidth: 0,
  },
  docBox: {
    backgroundColor: palette.surfaceContainerLow,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.md,
    padding: spacing.gutterSm,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: spacing.gutterSm,
  },
  flexBtn: {
    flex: 1,
  },
});
