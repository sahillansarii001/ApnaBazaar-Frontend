import { Redirect, Tabs } from 'expo-router';
import { RoleBottomBar, type RoleTabItem } from '@/components/navigation/RoleBottomBar';
import { useRoleWorkspaceGuard } from '@/hooks/useRoleWorkspaceGuard';
import { useBuildingAdminStore } from '@/store/buildingAdminStore';

const BUILDING_ADMIN_TABS: RoleTabItem[] = [
  { routeName: 'index', label: 'Home', icon: 'home' },
  { routeName: 'residents', label: 'Residents', icon: 'group' },
  { routeName: 'deliveries', label: 'Deliveries', icon: 'local_shipping' },
  { routeName: 'announcements', label: 'Notices', icon: 'campaign' },
  { routeName: 'profile', label: 'Profile', icon: 'apartment' },
];

const BUILDING_SOCKET_EVENTS = [
  'building:resident_reviewed',
  'building:delivery_updated',
  'order:created',
  'order:status_updated',
  'notification:new',
];

export default function BuildingAdminLayout() {
  const hydrateBuildingWorkspace = useBuildingAdminStore(
    (state) => state.hydrateBuildingWorkspace
  );
  const authorized = useRoleWorkspaceGuard(
    'building-admin',
    hydrateBuildingWorkspace,
    BUILDING_SOCKET_EVENTS
  );

  if (!authorized) {
    return <Redirect href="/(auth)/role-portal" />;
  }

  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <RoleBottomBar {...props} items={BUILDING_ADMIN_TABS} />}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="residents" />
      <Tabs.Screen name="deliveries" />
      <Tabs.Screen name="announcements" />
      <Tabs.Screen name="profile" />
      <Tabs.Screen name="floors-flats" options={{ href: null }} />
      <Tabs.Screen name="group-orders" options={{ href: null }} />
    </Tabs>
  );
}
