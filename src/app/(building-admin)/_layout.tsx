import { Tabs } from 'expo-router';
import { RoleBottomBar, type RoleTabItem } from '@/components/navigation/RoleBottomBar';

const BUILDING_ADMIN_TABS: RoleTabItem[] = [
  { routeName: 'index', label: 'Home', icon: 'home' },
  { routeName: 'residents', label: 'Residents', icon: 'group' },
  { routeName: 'deliveries', label: 'Deliveries', icon: 'local_shipping' },
  { routeName: 'announcements', label: 'Notices', icon: 'campaign' },
  { routeName: 'profile', label: 'Profile', icon: 'apartment' },
];

export default function BuildingAdminLayout() {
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
    </Tabs>
  );
}
