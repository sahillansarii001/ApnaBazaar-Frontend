import { Pressable, StyleSheet, Text, View } from 'react-native';
import { AppIcon } from '@/components/common/AppIcon';
import { StatusBadge } from '@/components/common/StatusBadge';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';
import type { UserRole } from '@/types/domain';

export interface RoleWorkspaceOption {
  role: UserRole;
  title: string;
  subtitle: string;
  icon: string;
  screenBadge: string;
  entryRoute:
    | '/(customer)'
    | '/(vendor)'
    | '/(delivery)'
    | '/(super-admin)'
    | '/(building-admin)';
}

export const ROLE_WORKSPACE_OPTIONS: RoleWorkspaceOption[] = [
  {
    role: 'customer',
    title: 'Customer App',
    subtitle: 'Browse kirana shops, Group Deals & Multi-Shop Cart',
    icon: 'shopping_bag',
    screenBadge: '5 Tabs',
    entryRoute: '/(customer)',
  },
  {
    role: 'vendor',
    title: 'Vendor App',
    subtitle: 'Sharma Grocery • Orders, inventory, deals & payouts',
    icon: 'storefront',
    screenBadge: '5 Tabs',
    entryRoute: '/(vendor)',
  },
  {
    role: 'delivery',
    title: 'Delivery Partner App',
    subtitle: 'Vikram Singh • Route map, QR pickup & handover',
    icon: 'two_wheeler',
    screenBadge: '6 Flows',
    entryRoute: '/(delivery)',
  },
  {
    role: 'super-admin',
    title: 'Super Admin App',
    subtitle: 'Platform GMV, KYC approvals, orders & analytics',
    icon: 'bar_chart',
    screenBadge: '6 Views',
    entryRoute: '/(super-admin)',
  },
  {
    role: 'building-admin',
    title: 'Building Admin App',
    subtitle: 'Green Heights • Flats, residents, slots & notices',
    icon: 'apartment',
    screenBadge: '6 Views',
    entryRoute: '/(building-admin)',
  },
];

interface RoleWorkspaceListProps {
  selectedRole: UserRole;
  onOpenWorkspace: (role: UserRole) => void;
}

export function RoleWorkspaceList({
  selectedRole,
  onOpenWorkspace,
}: RoleWorkspaceListProps) {
  return (
    <View style={styles.workspaceList}>
      <Text style={[typography.titleMd, styles.sectionTitle]}>Open Role Workspace</Text>
      {ROLE_WORKSPACE_OPTIONS.map((workspaceOption) => {
        const isSelected = selectedRole === workspaceOption.role;
        return (
          <Pressable
            key={workspaceOption.role}
            onPress={() => onOpenWorkspace(workspaceOption.role)}
            style={({ pressed }) => [
              styles.workspaceCard,
              isSelected && styles.workspaceCardSelected,
              pressed && styles.workspaceCardPressed,
            ]}
          >
            <View style={styles.roleIconBox}>
              <AppIcon name={workspaceOption.icon} size={22} color={palette.primary} />
            </View>
            <View style={styles.roleDetails}>
              <View style={styles.roleHeaderRow}>
                <Text style={[typography.titleMd, styles.roleTitle]}>
                  {workspaceOption.title}
                </Text>
                <StatusBadge label={workspaceOption.screenBadge} tone="soft" pill />
              </View>
              <Text style={[typography.bodySm, styles.roleSubtitle]}>
                {workspaceOption.subtitle}
              </Text>
            </View>
            <AppIcon name="arrow_forward" size={18} color={palette.primary} />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  workspaceList: {
    gap: spacing.gutterSm,
  },
  sectionTitle: {
    color: palette.onSurface,
  },
  workspaceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.gutterMd,
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    ...cardElevation,
  },
  workspaceCardSelected: {
    borderColor: palette.primary,
  },
  workspaceCardPressed: {
    backgroundColor: palette.surfaceContainerLow,
  },
  roleIconBox: {
    width: 44,
    height: 44,
    borderRadius: radii.default,
    backgroundColor: palette.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleDetails: {
    flex: 1,
    gap: 2,
    minWidth: 0,
  },
  roleHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterXs,
  },
  roleTitle: {
    color: palette.onSurface,
    flexShrink: 1,
  },
  roleSubtitle: {
    color: palette.onSurfaceVariant,
  },
});
