import { Tabs } from 'expo-router';
import { RoleBottomBar, type RoleTabItem } from '@/components/navigation/RoleBottomBar';

const SUPER_ADMIN_TABS: RoleTabItem[] = [
  { routeName: 'index', label: 'Home', icon: 'home' },
  { routeName: 'customers', label: 'Users', icon: 'group' },
  { routeName: 'orders', label: 'Orders', icon: 'receipt_long' },
  { routeName: 'analytics', label: 'Analytics', icon: 'bar_chart' },
  { routeName: 'more', label: 'More', icon: 'apps' },
];

export default function SuperAdminLayout() {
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
    </Tabs>
  );
}
