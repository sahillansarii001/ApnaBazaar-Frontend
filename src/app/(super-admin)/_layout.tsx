import { Redirect, Tabs } from 'expo-router';
import { RoleBottomBar, type RoleTabItem } from '@/components/navigation/RoleBottomBar';
import { useRoleWorkspaceGuard } from '@/hooks/useRoleWorkspaceGuard';
import { useSuperAdminStore } from '@/store/superAdminStore';

const SUPER_ADMIN_TABS: RoleTabItem[] = [
  { routeName: 'index', label: 'Home', icon: 'home' },
  { routeName: 'customers', label: 'Users', icon: 'group' },
  { routeName: 'orders', label: 'Orders', icon: 'receipt_long' },
  { routeName: 'analytics', label: 'Analytics', icon: 'bar_chart' },
  { routeName: 'more', label: 'More', icon: 'apps' },
];

const ADMIN_SOCKET_EVENTS = ['order:created', 'order:status_updated', 'notification:new'];

export default function SuperAdminLayout() {
  const hydrateAdminOverview = useSuperAdminStore(
    (state) => state.hydrateAdminOverview
  );
  const authorized = useRoleWorkspaceGuard(
    'super-admin',
    hydrateAdminOverview,
    ADMIN_SOCKET_EVENTS
  );

  if (!authorized) {
    return <Redirect href="/(auth)/role-portal" />;
  }

  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <RoleBottomBar {...props} items={SUPER_ADMIN_TABS} />}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="customers" />
      <Tabs.Screen name="orders" />
      <Tabs.Screen name="analytics" />
      <Tabs.Screen name="more" />
      <Tabs.Screen name="vendor-verification" options={{ href: null }} />
      <Tabs.Screen name="support" options={{ href: null }} />
      <Tabs.Screen name="coupons" options={{ href: null }} />
    </Tabs>
  );
}
