import { Redirect, Tabs } from 'expo-router';
import { RoleBottomBar, type RoleTabItem } from '@/components/navigation/RoleBottomBar';
import { useRoleWorkspaceGuard } from '@/hooks/useRoleWorkspaceGuard';
import { useCustomerStore } from '@/store/customerStore';

const CUSTOMER_TABS: RoleTabItem[] = [
  { routeName: 'index', label: 'Home', icon: 'home' },
  { routeName: 'categories', label: 'Categories', icon: 'category' },
  { routeName: 'group-deals/index', label: 'Group Deals', icon: 'groups' },
  { routeName: 'orders', label: 'Orders', icon: 'receipt_long' },
  { routeName: 'profile', label: 'Profile', icon: 'person' },
];

const CUSTOMER_SOCKET_EVENTS = [
  'group:quantity_updated',
  'group:tier_unlocked',
  'group:completed',
  'order:status_updated',
  'notification:new',
];

export default function CustomerLayout() {
  const hydrateCustomerWorkspace = useCustomerStore(
    (state) => state.hydrateCustomerWorkspace
  );
  const authorized = useRoleWorkspaceGuard(
    'customer',
    hydrateCustomerWorkspace,
    CUSTOMER_SOCKET_EVENTS
  );

  if (!authorized) {
    return <Redirect href="/(auth)/role-portal" />;
  }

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
