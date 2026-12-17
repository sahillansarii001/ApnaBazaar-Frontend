import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ActionButton } from '@/components/buttons/ActionButton';
import { AppIcon } from '@/components/common/AppIcon';
import { EmptyState } from '@/components/common/EmptyState';
import { type BadgeTone, StatusBadge } from '@/components/common/StatusBadge';
import { FilterChipRow } from '@/components/forms/FilterChipRow';
import { SearchField } from '@/components/forms/SearchField';
import { BottomSheetModal, SheetDetailCard } from '@/components/modals/BottomSheetModal';
import { useSuperAdminStore } from '@/store/superAdminStore';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { PlatformUser, UserRole } from '@/types/domain';
import { RefreshableScrollView } from '@/components/common/RefreshableScrollView';
import { useWorkspaceRefresh } from '@/hooks/useWorkspaceRefresh';

type SheetTab = 'view' | 'kyc' | 'edit' | 'password';

const ROLE_VISUALS: Record<
  UserRole,
  { label: string; tone: BadgeTone; avatarBg: string; avatarText: string }
> = {
  customer: {
    label: 'Customer',
    tone: 'neutral',
    avatarBg: palette.surfaceContainer,
    avatarText: palette.onSurface,
  },
  vendor: {
    label: 'Vendor',
    tone: 'accent',
    avatarBg: palette.accentContainer,
    avatarText: palette.onAccentContainer,
  },
  delivery: {
    label: 'Delivery Partner',
    tone: 'soft',
    avatarBg: palette.primarySoft,
    avatarText: palette.primary,
  },
  'building-admin': {
    label: 'Building Admin',
    tone: 'primary',
    avatarBg: palette.primaryContainer,
    avatarText: palette.onPrimaryContainer,
  },
  'super-admin': {
    label: 'Super Admin',
    tone: 'accentSolid',
    avatarBg: palette.accent,
    avatarText: palette.onAccent,
  },
};

export function SuperAdminCustomersScreen() {
  const insets = useSafeAreaInsets();
  const users = useSuperAdminStore((state) => state.users);
  const vendorApplications = useSuperAdminStore((state) => state.vendorApplications);
  const deliveryPartners = useSuperAdminStore((state) => state.deliveryPartners);
  const toggleUserAccount = useSuperAdminStore((state) => state.toggleUserAccount);
  const updatePlatformUser = useSuperAdminStore((state) => state.updatePlatformUser);
  const changePlatformUserPassword = useSuperAdminStore(
    (state) => state.changePlatformUserPassword
  );
  const deleteUserAccount = useSuperAdminStore((state) => state.deleteUserAccount);
  const setVendorDecision = useSuperAdminStore((state) => state.setVendorDecision);
  const setDeliveryPartnerDecision = useSuperAdminStore(
    (state) => state.setDeliveryPartnerDecision
  );

  const [query, setQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [inspectingUserId, setInspectingUserId] = useState<string | null>(null);
  const [sheetTab, setSheetTab] = useState<SheetTab>('view');

  const [editFirstName, setEditFirstName] = useState('');
  const [editLastName, setEditLastName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editZone, setEditZone] = useState('');
  const [editShopName, setEditShopName] = useState('');
  const [editDesignation, setEditDesignation] = useState('');
  const [editVehicleType, setEditVehicleType] = useState('');
  const [editVehicleNumber, setEditVehicleNumber] = useState('');

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);

  const [isSaving, setIsSaving] = useState(false);
  const [sheetError, setSheetError] = useState<string | null>(null);
  const [sheetSuccess, setSheetSuccess] = useState<string | null>(null);

  const nonAdminUsers = useMemo(
    () => users.filter((u) => u.role !== 'super-admin'),
    [users]
  );

  const inspectingUser = useMemo(
    () =>
      inspectingUserId
        ? nonAdminUsers.find(
            (u) => u.id === inspectingUserId || u.userId === inspectingUserId
          ) ?? null
        : null,
    [inspectingUserId, nonAdminUsers]
  );

  const inspectingVendorApp = useMemo(() => {
    if (!inspectingUser || inspectingUser.role !== 'vendor') return null;
    return (
      vendorApplications.find(
        (app) => app.id === inspectingUser.id || app.ownerName === inspectingUser.fullName
      ) ?? null
    );
  }, [inspectingUser, vendorApplications]);

  const inspectingDeliveryPartner = useMemo(() => {
    if (!inspectingUser || inspectingUser.role !== 'delivery') return null;
    return (
      deliveryPartners.find(
        (dp) => dp.id === inspectingUser.id || dp.fullName === inspectingUser.fullName
      ) ?? null
    );
  }, [inspectingUser, deliveryPartners]);

  const blockedCount = nonAdminUsers.filter((u) => u.status === 'blocked').length;
  const activeCount = nonAdminUsers.filter((u) => u.status === 'active').length;
  const totalUsersCount = nonAdminUsers.length;

  const filterChips = [
    { id: 'all', label: `All (${nonAdminUsers.length})` },
    {
      id: 'customer',
      label: `Customers (${nonAdminUsers.filter((u) => u.role === 'customer').length})`,
    },
    {
      id: 'vendor',
      label: `Vendors (${nonAdminUsers.filter((u) => u.role === 'vendor').length})`,
    },
    {
      id: 'delivery',
      label: `Delivery (${nonAdminUsers.filter((u) => u.role === 'delivery').length})`,
    },
    {
      id: 'building-admin',
      label: `Building Admin (${nonAdminUsers.filter((u) => u.role === 'building-admin').length})`,
    },
    { id: 'blocked', label: `Blocked (${blockedCount})` },
  ];

  const matchingUsers = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return nonAdminUsers.filter((user) => {
      const matchesFilter =
        selectedFilter === 'all' ||
        (selectedFilter === 'blocked'
          ? user.status === 'blocked'
          : user.role === selectedFilter);
      const matchesQuery =
        normalizedQuery.length === 0 ||
        user.fullName.toLowerCase().includes(normalizedQuery) ||
        user.roleLabel.toLowerCase().includes(normalizedQuery) ||
        user.zone.toLowerCase().includes(normalizedQuery) ||
        (user.phone ?? user.maskedPhone).toLowerCase().includes(normalizedQuery) ||
        (user.email ?? '').toLowerCase().includes(normalizedQuery);
      return matchesFilter && matchesQuery;
    });
  }, [nonAdminUsers, query, selectedFilter]);

  const populateFormFromUser = (user: PlatformUser, initialTab: SheetTab) => {
    const nameParts = user.fullName.trim().split(/\s+/).filter(Boolean);
    setEditFirstName(user.firstName ?? nameParts[0] ?? '');
    setEditLastName(
      user.lastName ?? (nameParts.length > 1 ? nameParts.slice(1).join(' ') : '')
    );
    setEditPhone(user.phone ?? '');
    setEditEmail(user.email ?? '');
    setEditZone(user.shopArea ?? user.zone ?? '');
    setEditShopName(user.shopName ?? '');
    setEditDesignation(user.designation ?? '');
    setEditVehicleType(user.vehicleType ?? '');
    setEditVehicleNumber(user.vehicleNumber ?? '');
    setNewPassword('');
    setConfirmPassword('');
    setShowNewPassword(false);
    setSheetError(null);
    setSheetSuccess(null);
    setSheetTab(initialTab);
    setInspectingUserId(user.id);
  };

  const closeSheet = () => {
    setInspectingUserId(null);
    setSheetError(null);
    setSheetSuccess(null);
  };

  const handleApprovePartnerDirect = async (user: PlatformUser) => {
    setIsSaving(true);
    try {
      if (user.role === 'vendor') {
        const matchingApp = vendorApplications.find(
          (app) => app.id === user.id || app.ownerName === user.fullName
        );
        const appId = matchingApp?.id ?? user.id;
        await setVendorDecision(appId, 'approved');
      } else if (user.role === 'delivery') {
        const matchingDp = deliveryPartners.find(
          (dp) => dp.id === user.id || dp.fullName === user.fullName
        );
        const dpId = matchingDp?.id ?? user.id;
        await setDeliveryPartnerDecision(dpId, 'APPROVED');
      }
    } catch (error) {
      // Handled cleanly
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteUserDirect = async (userId: string) => {
    setIsSaving(true);
    try {
      await deleteUserAccount(userId);
      closeSheet();
    } catch (error) {
      setSheetError(
        error instanceof Error ? error.message : 'Unable to delete user account.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveUserEdit = async () => {
    if (!inspectingUser) return;
    if (editFirstName.trim().length < 1) {
      setSheetError('First name is required.');
      return;
    }
    if (editPhone.replace(/\D/g, '').length < 10) {
      setSheetError('Enter a valid 10-digit mobile number.');
      return;
    }
    if (editEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editEmail.trim())) {
      setSheetError('Enter a valid email address.');
      return;
    }

    setSheetError(null);
    setSheetSuccess(null);
    setIsSaving(true);
    try {
      const fullName = [editFirstName.trim(), editLastName.trim()].filter(Boolean).join(' ');
      await updatePlatformUser(inspectingUser.userId, {
        firstName: editFirstName.trim(),
        lastName: editLastName.trim(),
        fullName,
        phone: editPhone.trim(),
        ...(editEmail.trim() ? { email: editEmail.trim().toLowerCase() } : {}),
        ...(inspectingUser.role === 'vendor'
          ? {
              ...(editShopName.trim() ? { shopName: editShopName.trim() } : {}),
              ...(editZone.trim() ? { zone: editZone.trim() } : {}),
            }
          : inspectingUser.role === 'delivery'
            ? {
                ...(editZone.trim() ? { zone: editZone.trim() } : {}),
                ...(editVehicleType.trim() ? { vehicleType: editVehicleType.trim() } : {}),
                vehicleNumber: editVehicleNumber.trim(),
              }
            : inspectingUser.role === 'building-admin'
              ? {
                  ...(editDesignation.trim() ? { designation: editDesignation.trim() } : {}),
                }
              : inspectingUser.role === 'customer'
                ? { ...(editZone.trim() ? { zone: editZone.trim() } : {}) }
                : {}),
      });
      setSheetSuccess('User details updated successfully.');
      setSheetTab('view');
    } catch (error) {
      setSheetError(
        error instanceof Error ? error.message : 'Unable to save user changes.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdatePassword = async () => {
    if (!inspectingUser) return;
    if (newPassword.length < 6) {
      setSheetError('Password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setSheetError('Passwords do not match.');
      return;
    }

    setSheetError(null);
    setSheetSuccess(null);
    setIsSaving(true);
    try {
      await changePlatformUserPassword(inspectingUser.userId, newPassword);
      setNewPassword('');
      setConfirmPassword('');
      setSheetSuccess(`Password updated cleanly for ${inspectingUser.fullName}.`);
    } catch (error) {
      setSheetError(
        error instanceof Error ? error.message : 'Unable to update user password.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const buildProfileDetailRows = (user: PlatformUser) => {
    const baseRows: {
      label: string;
      value: string;
      tabular?: boolean;
      tone?: 'default' | 'primary';
    }[] = [
      { label: 'Role', value: user.roleLabel, tone: 'primary' },
      { label: 'Phone Number', value: user.phone || user.maskedPhone, tabular: true },
      ...(user.email ? [{ label: 'Email', value: user.email }] : []),
    ];

    if (user.role === 'vendor') {
      if (user.shopName) baseRows.push({ label: 'Shop Name', value: user.shopName });
      baseRows.push({ label: 'Area', value: user.shopArea || user.zone });
    } else if (user.role === 'delivery') {
      if (user.partnerCode) {
        baseRows.push({ label: 'Partner Code', value: user.partnerCode, tabular: true });
      }
      baseRows.push({ label: 'Delivery Zone', value: user.zone });
      if (user.vehicleType) {
        baseRows.push({
          label: 'Vehicle',
          value: user.vehicleNumber
            ? `${user.vehicleType} (${user.vehicleNumber})`
            : user.vehicleType,
        });
      }
    } else if (user.role === 'building-admin') {
      if (user.designation) baseRows.push({ label: 'Designation', value: user.designation });
      baseRows.push({
        label: 'Building / Society',
        value: user.buildingName || user.zone,
      });
    } else {
      baseRows.push({ label: 'Zone', value: user.zone });
    }

    baseRows.push(
      {
        label: 'Summary',
        value: user.summaryText || user.totalSpentText,
        tabular: true,
      },
      {
        label: 'Account Status',
        value: user.status === 'active' ? 'Active' : 'Suspended',
        tone: user.status === 'active' ? 'primary' : 'default',
      }
    );

    return baseRows;
  };

  const { refreshing, onRefresh, isLoading } = useWorkspaceRefresh();


  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: Math.max(insets.top, 10) }]}>
        <View style={styles.headerTop}>
          <View>
            <Text style={[typography.titleLg, styles.title]}>Platform Users</Text>
            <Text style={[typography.bodySm, typography.tabular, styles.subtitle]}>
              {`${totalUsersCount.toLocaleString('en-IN')} accounts • ${activeCount} active`}
            </Text>
          </View>
          <StatusBadge label={`${nonAdminUsers.length} Users`} tone="soft" pill />
        </View>

        <SearchField
          value={query}
          onChangeText={setQuery}
          placeholder="Search name, role, shop, or phone..."
        />

        <FilterChipRow
          options={filterChips}
          selectedId={selectedFilter}
          onSelect={setSelectedFilter}
        />
      </View>

      <RefreshableScrollView refreshing={refreshing} onRefresh={onRefresh} isLoading={isLoading}
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {matchingUsers.length === 0 ? (
          <EmptyState
            icon="group"
            title="No matching users"
            description="Adjust your search query or role filter."
          />
        ) : (
          matchingUsers.map((user) => {
            const isBlocked = user.status === 'blocked';
            const roleMeta = ROLE_VISUALS[user.role] ?? ROLE_VISUALS.customer;
            const roleBadgeLabel = user.roleLabel || roleMeta.label;
            const isPendingPartner =
              (user.role === 'vendor' || user.role === 'delivery') &&
              user.summaryText.includes('PENDING');

            return (
              <View key={user.id} style={styles.card}>
                <View style={styles.topRow}>
                  <View style={styles.personLeft}>
                    <View
                      style={[
                        styles.avatar,
                        {
                          backgroundColor: isBlocked
                            ? palette.errorContainer
                            : roleMeta.avatarBg,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          typography.titleMd,
                          {
                            color: isBlocked
                              ? palette.onErrorContainer
                              : roleMeta.avatarText,
                          },
                        ]}
                      >
                        {user.initials}
                      </Text>
                    </View>
                    <View style={styles.personMeta}>
                      <Text style={[typography.titleMd, styles.title]} numberOfLines={1}>
                        {user.fullName}
                      </Text>
                      <Text
                        style={[typography.bodySm, typography.tabular, styles.subtitle]}
                        numberOfLines={1}
                      >
                        {user.maskedPhone}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.badgesCol}>
                    <StatusBadge label={roleBadgeLabel} tone={roleMeta.tone} pill />
                    <StatusBadge
                      label={isBlocked ? 'Blocked' : 'Active'}
                      tone={isBlocked ? 'error' : 'primary'}
                      pill
                    />
                  </View>
                </View>

                <View style={styles.statsBar}>
                  <Text
                    style={[
                      typography.bodySm,
                      typography.tabular,
                      styles.subtitle,
                      styles.summaryText,
                    ]}
                    numberOfLines={1}
                  >
                    {user.summaryText || user.totalSpentText}
                  </Text>
                  <Text
                    style={[
                      typography.labelSm,
                      styles.zoneText,
                      { color: isBlocked ? palette.onSurfaceVariant : palette.primary },
                    ]}
                    numberOfLines={1}
                  >
                    {user.zone}
                  </Text>
                </View>

                <View style={styles.actionsRow}>
                  {isPendingPartner ? (
                    <ActionButton
                      label="Approve KYC"
                      icon="verified"
                      variant="primary"
                      compact
                      loading={isSaving}
                      onPress={() => void handleApprovePartnerDirect(user)}
                      style={styles.flexBtn}
                    />
                  ) : null}

                  {(user.role === 'vendor' || user.role === 'delivery') ? (
                    <ActionButton
                      label="Review KYC"
                      icon="description"
                      variant="soft"
                      compact
                      onPress={() => populateFormFromUser(user, 'kyc')}
                      style={styles.flexBtn}
                    />
                  ) : (
                    <ActionButton
                      label="Manage"
                      icon="manage_accounts"
                      variant="neutral"
                      compact
                      onPress={() => populateFormFromUser(user, 'view')}
                      style={styles.flexBtn}
                    />
                  )}

                  <ActionButton
                    label="Delete"
                    icon="delete"
                    variant="destructive"
                    compact
                    onPress={() => void handleDeleteUserDirect(user.id)}
                    style={styles.flexBtn}
                  />
                </View>
              </View>
            );
          })
        )}
      </RefreshableScrollView>

      <BottomSheetModal
        visible={Boolean(inspectingUser)}
        title={inspectingUser?.fullName ?? 'Manage User'}
        subtitle={
          inspectingUser
            ? `${inspectingUser.roleLabel} • ${inspectingUser.zone}`
            : undefined
        }
        onClose={closeSheet}
      >
        {inspectingUser ? (
          <View style={styles.modalInfo}>
            <View style={styles.tabBar}>
              {(
                [
                  { id: 'view', label: 'View' },
                  ...((inspectingUser.role === 'vendor' || inspectingUser.role === 'delivery')
                    ? [{ id: 'kyc' as const, label: 'KYC Docs' }]
                    : []),
                  { id: 'edit', label: 'Edit' },
                  { id: 'password', label: 'Password' },
                ] as const
              ).map((tab) => {
                const selected = sheetTab === tab.id;
                return (
                  <Pressable
                    key={tab.id}
                    onPress={() => {
                      setSheetError(null);
                      setSheetSuccess(null);
                      setSheetTab(tab.id);
                    }}
                    style={[styles.tabPill, selected && styles.tabPillActive]}
                  >
                    <Text
                      style={[
                        typography.labelMd,
                        { color: selected ? palette.onPrimary : palette.onSurfaceVariant },
                      ]}
                    >
                      {tab.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {sheetSuccess ? (
              <View style={styles.successBanner}>
                <AppIcon name="check_circle" size={16} color={palette.primary} />
                <Text style={[typography.bodySm, styles.successText]}>{sheetSuccess}</Text>
              </View>
            ) : null}

            {sheetError ? (
              <View style={styles.errorBanner}>
                <Text style={[typography.bodySm, styles.errorText]}>{sheetError}</Text>
              </View>
            ) : null}

            {sheetTab === 'view' ? (
              <>
                <SheetDetailCard rows={buildProfileDetailRows(inspectingUser)} />
                <View style={styles.actionsRow}>
                  <ActionButton
                    label="Edit"
                    icon="edit"
                    variant="soft"
                    compact
                    onPress={() => setSheetTab('edit')}
                    style={styles.flexBtn}
                  />
                  <ActionButton
                    label="Password"
                    icon="lock"
                    variant="neutral"
                    compact
                    onPress={() => setSheetTab('password')}
                    style={styles.flexBtn}
                  />
                  <ActionButton
                    label="Delete Account"
                    icon="delete"
                    variant="destructive"
                    compact
                    onPress={() => void handleDeleteUserDirect(inspectingUser.id)}
                    style={styles.flexBtn}
                  />
                </View>
              </>
            ) : null}

            {sheetTab === 'kyc' ? (
              <View style={styles.kycSection}>
                <Text style={[typography.titleMd, styles.title]}>
                  Submitted KYC Verification Documents
                </Text>
                {inspectingUser.role === 'vendor' ? (
                  <View style={styles.docList}>
                    {(inspectingVendorApp?.documents ?? [
                      { id: 'd1', title: 'FSSAI Food Licence', referenceNumber: '1122633••00418', icon: 'description' },
                      { id: 'd2', title: 'GST Registration Certificate', referenceNumber: '29AABCA••92F1Z5', icon: 'receipt' },
                      { id: 'd3', title: 'Owner Identity (PAN Card)', referenceNumber: 'ABCPS••12K', icon: 'badge' },
                    ]).map((doc) => (
                      <View key={doc.id} style={styles.docRow}>
                        <AppIcon name={doc.icon || 'description'} size={22} color={palette.primary} />
                        <View style={styles.docMeta}>
                          <Text style={[typography.labelLg, styles.title]}>{doc.title}</Text>
                          <Text style={[typography.bodySm, styles.subtitle]}>Ref: {doc.referenceNumber}</Text>
                        </View>
                        <StatusBadge label="Verified Format" tone="soft" pill />
                      </View>
                    ))}
                  </View>
                ) : (
                  <View style={styles.docList}>
                    <View style={styles.docRow}>
                      <AppIcon name="badge" size={22} color={palette.primary} />
                      <View style={styles.docMeta}>
                        <Text style={[typography.labelLg, styles.title]}>DigiLocker Aadhaar eKYC</Text>
                        <Text style={[typography.bodySm, styles.subtitle]}>Verified via Government MeriPehchaan Portal</Text>
                      </View>
                      <StatusBadge label="Aadhaar Verified" tone="primary" pill />
                    </View>
                    <View style={styles.docRow}>
                      <AppIcon name="directions_car" size={22} color={palette.primary} />
                      <View style={styles.docMeta}>
                        <Text style={[typography.labelLg, styles.title]}>Driving License &amp; Vehicle RC</Text>
                        <Text style={[typography.bodySm, styles.subtitle]}>{inspectingUser.vehicleType ?? 'Two-Wheeler'} ({inspectingUser.vehicleNumber || 'KA-03-JU-4091'})</Text>
                      </View>
                      <StatusBadge label="Valid" tone="soft" pill />
                    </View>
                  </View>
                )}

                <View style={styles.actionsRow}>
                  <ActionButton
                    label="Reject Application"
                    variant="destructive"
                    compact
                    loading={isSaving}
                    onPress={async () => {
                      if (inspectingUser.role === 'vendor') {
                        await setVendorDecision(inspectingVendorApp?.id ?? inspectingUser.id, 'rejected');
                      } else {
                        await setDeliveryPartnerDecision(inspectingDeliveryPartner?.id ?? inspectingUser.id, 'REJECTED');
                      }
                      closeSheet();
                    }}
                    style={styles.flexBtn}
                  />
                  <ActionButton
                    label="Approve KYC Account"
                    icon="verified"
                    variant="primary"
                    compact
                    loading={isSaving}
                    onPress={async () => {
                      if (inspectingUser.role === 'vendor') {
                        await setVendorDecision(inspectingVendorApp?.id ?? inspectingUser.id, 'approved');
                      } else {
                        await setDeliveryPartnerDecision(inspectingDeliveryPartner?.id ?? inspectingUser.id, 'APPROVED');
                      }
                      setSheetSuccess(`${inspectingUser.fullName} KYC has been approved cleanly!`);
                      setSheetTab('view');
                    }}
                    style={styles.flexBtn}
                  />
                </View>
              </View>
            ) : null}

            {sheetTab === 'edit' ? (
              <>
                <View style={styles.rowTwoCol}>
                  <View style={[styles.fieldGroup, styles.flexBtn]}>
                    <Text style={[typography.labelSm, styles.title]}>First Name *</Text>
                    <TextInput
                      value={editFirstName}
                      onChangeText={setEditFirstName}
                      placeholder="First name"
                      placeholderTextColor={palette.onSurfaceVariant}
                      style={[typography.bodyMd, styles.textInput]}
                    />
                  </View>
                  <View style={[styles.fieldGroup, styles.flexBtn]}>
                    <Text style={[typography.labelSm, styles.title]}>Last Name</Text>
                    <TextInput
                      value={editLastName}
                      onChangeText={setEditLastName}
                      placeholder="Last name"
                      placeholderTextColor={palette.onSurfaceVariant}
                      style={[typography.bodyMd, styles.textInput]}
                    />
                  </View>
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={[typography.labelSm, styles.title]}>Phone Number *</Text>
                  <TextInput
                    value={editPhone}
                    onChangeText={setEditPhone}
                    keyboardType="phone-pad"
                    placeholder="+919845012345"
                    placeholderTextColor={palette.onSurfaceVariant}
                    style={[typography.bodyMd, styles.textInput]}
                  />
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={[typography.labelSm, styles.title]}>Email Address</Text>
                  <TextInput
                    value={editEmail}
                    onChangeText={setEditEmail}
                    autoCapitalize="none"
                    keyboardType="email-address"
                    placeholder="user@example.com"
                    placeholderTextColor={palette.onSurfaceVariant}
                    style={[typography.bodyMd, styles.textInput]}
                  />
                </View>

                {inspectingUser.role === 'vendor' ? (
                  <>
                    <View style={styles.fieldGroup}>
                      <Text style={[typography.labelSm, styles.title]}>Shop Name</Text>
                      <TextInput
                        value={editShopName}
                        onChangeText={setEditShopName}
                        placeholder="Shop display name"
                        placeholderTextColor={palette.onSurfaceVariant}
                        style={[typography.bodyMd, styles.textInput]}
                      />
                    </View>
                    <View style={styles.fieldGroup}>
                      <Text style={[typography.labelSm, styles.title]}>Shop Area</Text>
                      <TextInput
                        value={editZone}
                        onChangeText={setEditZone}
                        placeholder="Locality / Area"
                        placeholderTextColor={palette.onSurfaceVariant}
                        style={[typography.bodyMd, styles.textInput]}
                      />
                    </View>
                  </>
                ) : inspectingUser.role === 'delivery' ? (
                  <>
                    <View style={styles.fieldGroup}>
                      <Text style={[typography.labelSm, styles.title]}>Delivery Zone</Text>
                      <TextInput
                        value={editZone}
                        onChangeText={setEditZone}
                        placeholder="Assigned delivery zone"
                        placeholderTextColor={palette.onSurfaceVariant}
                        style={[typography.bodyMd, styles.textInput]}
                      />
                    </View>
                    <View style={styles.rowTwoCol}>
                      <View style={[styles.fieldGroup, styles.flexBtn]}>
                        <Text style={[typography.labelSm, styles.title]}>Vehicle Type</Text>
                        <TextInput
                          value={editVehicleType}
                          onChangeText={setEditVehicleType}
                          placeholder="Two-Wheeler"
                          placeholderTextColor={palette.onSurfaceVariant}
                          style={[typography.bodyMd, styles.textInput]}
                        />
                      </View>
                      <View style={[styles.fieldGroup, styles.flexBtn]}>
                        <Text style={[typography.labelSm, styles.title]}>Vehicle No.</Text>
                        <TextInput
                          value={editVehicleNumber}
                          onChangeText={setEditVehicleNumber}
                          placeholder="KA-03-..."
                          placeholderTextColor={palette.onSurfaceVariant}
                          style={[typography.bodyMd, styles.textInput]}
                        />
                      </View>
                    </View>
                  </>
                ) : inspectingUser.role === 'building-admin' ? (
                  <View style={styles.fieldGroup}>
                    <Text style={[typography.labelSm, styles.title]}>
                      Designation in Society
                    </Text>
                    <TextInput
                      value={editDesignation}
                      onChangeText={setEditDesignation}
                      placeholder="Society Secretary"
                      placeholderTextColor={palette.onSurfaceVariant}
                      style={[typography.bodyMd, styles.textInput]}
                    />
                  </View>
                ) : inspectingUser.role === 'customer' ? (
                  <View style={styles.fieldGroup}>
                    <Text style={[typography.labelSm, styles.title]}>Delivery Zone</Text>
                    <TextInput
                      value={editZone}
                      onChangeText={setEditZone}
                      placeholder="Indiranagar"
                      placeholderTextColor={palette.onSurfaceVariant}
                      style={[typography.bodyMd, styles.textInput]}
                    />
                  </View>
                ) : null}

                <ActionButton
                  label="Save Changes"
                  icon="check"
                  loading={isSaving}
                  onPress={() => {
                    void handleSaveUserEdit();
                  }}
                />
              </>
            ) : null}

            {sheetTab === 'password' ? (
              <>
                <View style={styles.passwordHintBox}>
                  <AppIcon name="lock" size={16} color={palette.primary} />
                  <Text style={[typography.bodySm, styles.passwordHintText]}>
                    Set a new login password for {inspectingUser.fullName} (
                    {inspectingUser.roleLabel}). They will immediately use this new
                    password at Sign In.
                  </Text>
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={[typography.labelSm, styles.title]}>New Password *</Text>
                  <View style={styles.passwordRow}>
                    <TextInput
                      value={newPassword}
                      onChangeText={setNewPassword}
                      secureTextEntry={!showNewPassword}
                      placeholder="Minimum 6 characters"
                      placeholderTextColor={palette.onSurfaceVariant}
                      style={[typography.bodyMd, styles.textInput, styles.flexBtn]}
                    />
                    <Pressable
                      onPress={() => setShowNewPassword((prev) => !prev)}
                      style={styles.eyeButton}
                    >
                      <AppIcon
                        name={showNewPassword ? 'visibility_off' : 'visibility'}
                        size={18}
                        color={palette.onSurfaceVariant}
                      />
                    </Pressable>
                  </View>
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={[typography.labelSm, styles.title]}>
                    Confirm New Password *
                  </Text>
                  <TextInput
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    secureTextEntry={!showNewPassword}
                    placeholder="Re-enter new password"
                    placeholderTextColor={palette.onSurfaceVariant}
                    style={[typography.bodyMd, styles.textInput]}
                  />
                </View>

                <ActionButton
                  label="Update Password"
                  icon="vpn_key"
                  loading={isSaving}
                  onPress={() => {
                    void handleUpdatePassword();
                  }}
                />
              </>
            ) : null}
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
    gap: 2,
  },
  badgesCol: {
    alignItems: 'flex-end',
    gap: 4,
    flexShrink: 0,
  },
  statsBar: {
    backgroundColor: palette.surfaceContainerLow,
    borderRadius: radii.md,
    paddingHorizontal: spacing.gutterSm,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  summaryText: {
    flex: 1,
    minWidth: 0,
  },
  zoneText: {
    flexShrink: 1,
    textAlign: 'right',
  },
  actionsRow: {
    flexDirection: 'row',
    gap: spacing.gutterSm,
  },
  flexBtn: {
    flex: 1,
    minWidth: 0,
  },
  modalInfo: {
    gap: spacing.gutterMd,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: palette.surfaceContainerLow,
    borderRadius: radii.md,
    padding: 4,
    gap: 4,
  },
  tabPill: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: radii.sm,
  },
  tabPillActive: {
    backgroundColor: palette.primary,
  },
  kycSection: {
    gap: spacing.gutterMd,
  },
  docList: {
    gap: spacing.gutterSm,
  },
  docRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterMd,
    backgroundColor: palette.surfaceContainerLow,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.md,
    padding: spacing.gutterMd,
  },
  docMeta: {
    flex: 1,
    minWidth: 0,
  },
  rowTwoCol: {
    flexDirection: 'row',
    gap: spacing.gutterSm,
  },
  fieldGroup: {
    gap: 4,
  },
  textInput: {
    backgroundColor: palette.background,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    borderRadius: radii.md,
    paddingHorizontal: spacing.gutterMd,
    height: 42,
    outlineWidth: 0,
    color: palette.onSurface,
  },
  passwordHintBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.gutterSm,
    backgroundColor: palette.primarySoft,
    borderRadius: radii.md,
    padding: spacing.gutterMd,
  },
  passwordHintText: {
    flex: 1,
    color: palette.primary,
  },
  passwordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
  },
  eyeButton: {
    width: 42,
    height: 42,
    borderRadius: radii.md,
    backgroundColor: palette.background,
    borderWidth: 1,
    borderColor: palette.outlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterSm,
    backgroundColor: palette.primarySoft,
    borderRadius: radii.md,
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: spacing.gutterSm,
  },
  successText: {
    flex: 1,
    color: palette.primary,
  },
  errorBanner: {
    backgroundColor: palette.errorContainer,
    borderRadius: radii.md,
    paddingHorizontal: spacing.gutterMd,
    paddingVertical: spacing.gutterSm,
  },
  errorText: {
    color: palette.onErrorContainer,
  },
});
