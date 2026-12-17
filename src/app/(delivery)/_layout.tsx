import { Redirect, Tabs } from 'expo-router';
import { RoleBottomBar, type RoleTabItem } from '@/components/navigation/RoleBottomBar';
import { isPartnerApprovalPending } from '@/constants/roleRoutes';
import { useRoleWorkspaceGuard } from '@/hooks/useRoleWorkspaceGuard';
import { useDeliveryStore } from '@/store/deliveryStore';
import { useSessionStore } from '@/store/sessionStore';

const DELIVERY_TABS: RoleTabItem[] = [
  { routeName: 'index', label: 'Home', icon: 'home' },
  { routeName: 'requests', label: 'Deliveries', icon: 'local_shipping' },
  { routeName: 'earnings', label: 'Earnings', icon: 'account_balance_wallet' },
  { routeName: 'profile', label: 'Profile', icon: 'person' },
];

const DELIVERY_SOCKET_EVENTS = [
  'delivery:new_assignment',
  'delivery:assigned',
  'package:qr_verified',
  'order:status_updated',
  'notification:new',
];

export default function DeliveryLayout() {
  const session = useSessionStore((state) => state.session);
  const hydrateDeliveryWorkspace = useDeliveryStore(
    (state) => state.hydrateDeliveryWorkspace
  );
  const authorized = useRoleWorkspaceGuard(
    'delivery',
    hydrateDeliveryWorkspace,
    DELIVERY_SOCKET_EVENTS
  );

  if (!authorized) {
    return (
      <Redirect
        href={
          session?.role === 'delivery' && isPartnerApprovalPending(session)
            ? '/(auth)/pending-approval'
            : '/(auth)/role-portal'
        }
      />
    );
  }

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
