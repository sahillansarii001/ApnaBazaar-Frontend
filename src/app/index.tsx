import { Redirect } from 'expo-router';
import { useSessionStore } from '@/store/sessionStore';
import type { UserRole } from '@/types/domain';

const ROLE_HOME_ROUTE: Record<UserRole, '/(customer)' | '/(vendor)' | '/(delivery)' | '/(super-admin)' | '/(building-admin)'> = {
  customer: '/(customer)',
  vendor: '/(vendor)',
  delivery: '/(delivery)',
  'super-admin': '/(super-admin)',
  'building-admin': '/(building-admin)',
};

export default function EntryIndex() {
  const session = useSessionStore((state) => state.session);

  if (!session) {
    return <Redirect href="/(auth)/role-portal" />;
  }

  return <Redirect href={ROLE_HOME_ROUTE[session.role]} />;
}
