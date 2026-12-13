import { Tabs } from 'expo-router';
import { RoleBottomBar, type RoleTabItem } from '@/components/navigation/RoleBottomBar';

const DELIVERY_TABS: RoleTabItem[] = [
  { routeName: 'index', label: 'Home', icon: 'home' },
  { routeName: 'requests', label: 'Deliveries', icon: 'local_shipping' },
  { routeName: 'earnings', label: 'Earnings', icon: 'account_balance_wallet' },
  { routeName: 'profile', label: 'Profile', icon: 'person' },
];

export default function DeliveryLayout() {
  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <RoleBottomBar {...props} items={DELIVERY_TABS} />}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="requests" />
      <Tabs.Screen name="earnings" />
      <Tabs.Screen name="profile" />
      <Tabs.Screen name="active-map" options={{ href: null }} />
      <Tabs.Screen name="shop-pickup" options={{ href: null }} />
      <Tabs.Screen name="customer-delivery" options={{ href: null }} />
    </Tabs>
  );
}
