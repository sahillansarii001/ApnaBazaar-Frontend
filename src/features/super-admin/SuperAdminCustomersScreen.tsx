import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ActionButton } from '@/components/buttons/ActionButton';
import { EmptyState } from '@/components/common/EmptyState';
import { StatusBadge } from '@/components/common/StatusBadge';
import { FilterChipRow } from '@/components/forms/FilterChipRow';
import { SearchField } from '@/components/forms/SearchField';
import { BottomSheetModal, SheetDetailCard } from '@/components/modals/BottomSheetModal';
import { appEnv } from '@/constants/env';
import { useSuperAdminStore } from '@/store/superAdminStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { PlatformCustomer } from '@/types/domain';

export function SuperAdminCustomersScreen() {
  const insets = useSafeAreaInsets();
  const customers = useSuperAdminStore((state) => state.customers);
  const platformStats = useSuperAdminStore((state) => state.platformStats);
  const toggleCustomerAccount = useSuperAdminStore((state) => state.toggleCustomerAccount);

  const [query, setQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [inspectingCustomer, setInspectingCustomer] = useState<PlatformCustomer | null>(null);

  const blockedCount = customers.filter((c) => c.status === 'blocked').length;
  const activeCount = customers.filter((c) => c.status === 'active').length;
  const totalCustomers = !appEnv.useMockData && platformStats
    ? platformStats.customersCount
    : 24810;

  const filterChips = [
    { id: 'all', label: 'All' },
    { id: 'active', label: 'Active' },
    {
      id: 'blocked',
      label: appEnv.useMockData ? 'Blocked (120)' : `Blocked (${blockedCount})`,
    },
    { id: 'new', label: 'New' },
  ];

  const matchingCustomers = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return customers.filter((customer) => {
      const matchesFilter =
        selectedFilter === 'all' ||
        (selectedFilter === 'new'
          ? Boolean(customer.isNewToday)
          : customer.status === selectedFilter);
      const matchesQuery =
        normalizedQuery.length === 0 ||
        customer.fullName.toLowerCase().includes(normalizedQuery) ||
        customer.zone.toLowerCase().includes(normalizedQuery) ||
        customer.maskedPhone.toLowerCase().includes(normalizedQuery);
      return matchesFilter && matchesQuery;
    });
  }, [customers, query, selectedFilter]);

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 10) }]}>
        <View style={styles.headerTop}>
          <View>
            <Text style={[typography.titleLg, styles.title]}>Customers</Text>
            <Text style={[typography.bodySm, typography.tabular, styles.subtitle]}>
              {appEnv.useMockData
                ? '24,810 total • 142 new today'
                : `${totalCustomers} total • ${customers.length} loaded`}
            </Text>
          </View>
          <StatusBadge
            label={appEnv.useMockData ? '24,690 Active' : `${activeCount} Active`}
            tone="soft"
            pill
          />
        </View>

        <SearchField
          value={query}
          onChangeText={setQuery}
          placeholder="Search customer name or phone..."
        />

        <FilterChipRow
          options={filterChips}
          selectedId={selectedFilter}
          onSelect={setSelectedFilter}
        />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {matchingCustomers.length === 0 ? (
          <EmptyState
            icon="group"
            title="No matching customers"
            description="Adjust your search query or status filter."
          />
        ) : (
          matchingCustomers.map((customer) => {
            const isBlocked = customer.status === 'blocked';
            return (
              <View key={customer.id} style={styles.card}>
                <View style={styles.topRow}>
                  <View style={styles.personLeft}>
                    <View
                      style={[
                        styles.avatar,
                        {
                          backgroundColor: isBlocked
                            ? palette.errorContainer
                            : palette.primaryContainer,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          typography.titleMd,
                          {
                            color: isBlocked
                              ? palette.onErrorContainer
                              : palette.onPrimaryContainer,
                          },
                        ]}
                      >
                        {customer.initials}
                      </Text>
                    </View>
                    <View style={styles.personMeta}>
                      <Text style={[typography.titleMd, styles.title]} numberOfLines={1}>
                        {customer.fullName}
                      </Text>
                      <Text style={[typography.bodySm, typography.tabular, styles.subtitle]}>
                        {customer.maskedPhone}
                      </Text>
                    </View>
                  </View>
                  <StatusBadge
                    label={isBlocked ? 'Blocked' : 'Active'}
                    tone={isBlocked ? 'error' : 'primary'}
                    pill
                  />
                </View>

                <View style={styles.statsBar}>
                  <Text style={[typography.bodySm, typography.tabular, styles.subtitle]}>
                    {customer.totalSpentText}
                  </Text>
                  <Text
                    style={[
                      typography.labelSm,
                      { color: isBlocked ? palette.onSurfaceVariant : palette.primary },
                    ]}
                  >
                    {customer.zone}
                  </Text>
                </View>

                <View style={styles.actionsRow}>
                  <ActionButton
                    label="View Profile"
                    variant="neutral"
                    compact
                    onPress={() => setInspectingCustomer(customer)}
                    style={styles.flexBtn}
                  />
                  <ActionButton
                    label={isBlocked ? 'Reactivate' : 'Suspend Account'}
                    variant={isBlocked ? 'primary' : 'destructive'}
                    compact
                    onPress={() => toggleCustomerAccount(customer.id)}
                    style={styles.flexBtn}
                  />
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      <BottomSheetModal
        visible={Boolean(inspectingCustomer)}
        title={inspectingCustomer?.fullName ?? 'Customer Profile'}
        subtitle={inspectingCustomer?.zone}
        onClose={() => setInspectingCustomer(null)}
      >
        {inspectingCustomer ? (
          <View style={styles.modalInfo}>
            <SheetDetailCard
              rows={[
                { label: 'Mobile Number', value: inspectingCustomer.maskedPhone, tabular: true },
                { label: 'Order History', value: inspectingCustomer.totalSpentText, tabular: true },
                {
                  label: 'Account Status',
                  value: inspectingCustomer.status === 'active' ? 'Active' : 'Suspended',
                  tone: inspectingCustomer.status === 'active' ? 'primary' : 'default',
                },
              ]}
            />
            <ActionButton
              label={
                inspectingCustomer.status === 'active'
                  ? 'Suspend Customer Account'
                  : 'Reactivate Customer Account'
              }
              variant={inspectingCustomer.status === 'active' ? 'destructive' : 'primary'}
              onPress={() => {
                toggleCustomerAccount(inspectingCustomer.id);
                setInspectingCustomer(null);
              }}
            />
          </View>
        ) : null}
      </BottomSheetModal>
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
  statsBar: {
    backgroundColor: palette.surfaceContainerLow,
    borderRadius: radii.md,
    paddingHorizontal: spacing.gutterSm,
    paddingVertical: 8,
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
  modalInfo: {
    gap: spacing.gutterMd,
  },
});
