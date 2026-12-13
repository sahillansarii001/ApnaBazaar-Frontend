import { Tabs } from 'expo-router';
import { RoleBottomBar, type RoleTabItem } from '@/components/navigation/RoleBottomBar';

const VENDOR_TABS: RoleTabItem[] = [
  { routeName: 'index', label: 'Home', icon: 'home' },
  { routeName: 'orders', label: 'Orders', icon: 'receipt_long' },
  { routeName: 'products', label: 'Products', icon: 'inventory_2' },
  { routeName: 'group-deals', label: 'Group Deals', icon: 'groups' },
  { routeName: 'earnings', label: 'Profile', icon: 'person' },
];

export default function VendorLayout() {
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <RoleBottomBar {...props} items={VENDOR_TABS} />}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="orders" />
      <Tabs.Screen name="products" />
      <Tabs.Screen name="group-deals" />
      <Tabs.Screen name="earnings" />
    </Tabs>
  );
}
