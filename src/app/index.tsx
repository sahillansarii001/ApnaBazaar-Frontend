import { Redirect } from 'expo-router';
import { ROLE_ENTRY_ROUTES } from '@/constants/roleRoutes';
import { useSessionStore } from '@/store/sessionStore';

export default function EntryIndex() {
  const session = useSessionStore((state) => state.session);

  if (!session) {
    return <Redirect href="/(customer)" />;
  }

  return <Redirect href={ROLE_ENTRY_ROUTES[session.role]} />;
}
