import { Redirect, Tabs, useRouter } from 'expo-router';
import { RoleBottomBar, type RoleTabItem } from '@/components/navigation/RoleBottomBar';
import { resolvePostAuthRoute } from '@/constants/roleRoutes';
import { useRoleWorkspaceGuard } from '@/hooks/useRoleWorkspaceGuard';
import { useCustomerStore } from '@/store/customerStore';
import { useSessionStore } from '@/store/sessionStore';

const CUSTOMER_SOCKET_EVENTS = [
  'group:quantity_updated',
  'group:tier_unlocked',
  'group:completed',
  'order:status_updated',
  'notification:new',
];

export default function CustomerLayout() {
  const router = useRouter();
  const session = useSessionStore((state) => state.session);
  const requestSignInForAction = useSessionStore((state) => state.requestSignInForAction);
  const hydrateCustomerWorkspace = useCustomerStore(
    (state) => state.hydrateCustomerWorkspace
  );
  const authorized = useRoleWorkspaceGuard(
    'customer',
    hydrateCustomerWorkspace,
    CUSTOMER_SOCKET_EVENTS,
    true
  );

  const customerTabs: RoleTabItem[] = [
    { routeName: 'index', label: 'Home', icon: 'home' },
    { routeName: 'categories', label: 'Categories', icon: 'category' },
    { routeName: 'group-deals/index', label: 'Group Deals', icon: 'groups' },
    { routeName: 'orders', label: 'Orders', icon: 'receipt_long' },
    {
      routeName: 'profile',
      label: session ? 'Profile' : 'Sign In',
      icon: session ? 'person' : 'account_circle',
    },
  ];

  if (!authorized) {
    return <Redirect href={session ? resolvePostAuthRoute(session) : '/(customer)'} />;
  }

  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <RoleBottomBar {...props} items={customerTabs} />}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="categories" />
      <Tabs.Screen name="group-deals/index" />
      <Tabs.Screen name="orders" />
      <Tabs.Screen
        name="profile"
        listeners={{
          tabPress: (event) => {
            if (!useSessionStore.getState().session) {
              event.preventDefault();
              requestSignInForAction({
                redirectRoute: '/(customer)/profile',
                reason: 'Sign in with your Apna बाजार account to open your profile.',
              });
              router.push('/(auth)/role-portal');
            }
          },
        }}
      />
      <Tabs.Screen name="group-deals/[dealId]" options={{ href: null }} />
      <Tabs.Screen name="product/[productId]" options={{ href: null }} />
      <Tabs.Screen name="cart" options={{ href: null }} />
    </Tabs>
  );
}
