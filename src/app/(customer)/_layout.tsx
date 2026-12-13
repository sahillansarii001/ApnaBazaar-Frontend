import { Tabs } from 'expo-router';
import { RoleBottomBar, type RoleTabItem } from '@/components/navigation/RoleBottomBar';

const CUSTOMER_TABS: RoleTabItem[] = [
  { routeName: 'index', label: 'Home', icon: 'home' },
  { routeName: 'categories', label: 'Categories', icon: 'category' },
  { routeName: 'group-deals/index', label: 'Group Deals', icon: 'groups' },
  { routeName: 'orders', label: 'Orders', icon: 'receipt_long' },
  { routeName: 'profile', label: 'Profile', icon: 'person' },
];

export default function CustomerLayout() {
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <RoleBottomBar {...props} items={CUSTOMER_TABS} />}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="categories" />
      <Tabs.Screen name="group-deals/index" />
      <Tabs.Screen name="orders" />
      <Tabs.Screen name="profile" />
      <Tabs.Screen name="group-deals/[dealId]" options={{ href: null }} />
      <Tabs.Screen name="product/[productId]" options={{ href: null }} />
      <Tabs.Screen name="cart" options={{ href: null }} />
    </Tabs>
  );
}
