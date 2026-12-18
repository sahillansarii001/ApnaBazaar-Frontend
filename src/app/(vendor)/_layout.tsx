import { Redirect, Tabs } from 'expo-router';
import { RoleBottomBar, type RoleTabItem } from '@/components/navigation/RoleBottomBar';
import { isPartnerApprovalPending } from '@/constants/roleRoutes';
import { useRoleWorkspaceGuard } from '@/hooks/useRoleWorkspaceGuard';
import { useSessionStore } from '@/store/sessionStore';
import { useVendorStore } from '@/store/vendorStore';

const VENDOR_TABS: RoleTabItem[] = [
  { routeName: 'index', label: 'Home', icon: 'home' },
  { routeName: 'orders', label: 'Orders', icon: 'receipt_long' },
  { routeName: 'products', label: 'Products & Categories', icon: 'inventory_2' },
  { routeName: 'group-deals', label: 'Group Deals', icon: 'groups' },
  { routeName: 'earnings', label: 'Profile', icon: 'person' },
];

const VENDOR_SOCKET_EVENTS = ['order:created', 'order:status_updated', 'notification:new'];

export default function VendorLayout() {
  const session = useSessionStore((state) => state.session);
  const hydrateVendorWorkspace = useVendorStore((state) => state.hydrateVendorWorkspace);
  const authorized = useRoleWorkspaceGuard(
    'vendor',
    hydrateVendorWorkspace,
    VENDOR_SOCKET_EVENTS
  );

  if (!authorized) {
    return (
      <Redirect
        href={
          session?.role === 'vendor' && isPartnerApprovalPending(session)
            ? '/(auth)/pending-approval'
            : '/(auth)/role-portal'
        }
      />
    );
  }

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
      <Tabs.Screen name="bulk-orders" options={{ href: null }} />
    </Tabs>
  );
}
