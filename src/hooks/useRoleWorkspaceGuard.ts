import { useEffect } from 'react';
import { appEnv } from '@/constants/env';
import { getActiveSocket } from '@/services/socketClient';
import { useSessionStore } from '@/store/sessionStore';
import type { UserRole } from '@/types/domain';

export function useRoleWorkspaceGuard(
  requiredRole: UserRole,
  hydrateWorkspace: (token?: string) => Promise<void>,
  socketEvents: string[] = [],
  allowGuest = false
): boolean {
  const session = useSessionStore((state) => state.session);
  const authorized = allowGuest
    ? !session || session.role === requiredRole || appEnv.useMockData
    : Boolean(session && session.role === requiredRole) || appEnv.useMockData;

  useEffect(() => {
    if (!authorized) return;
    void hydrateWorkspace(session?.token);
  }, [authorized, session?.token, hydrateWorkspace]);

  useEffect(() => {
    if (!authorized || appEnv.useMockData || !session?.token || socketEvents.length === 0) {
      return;
    }

    const socket = getActiveSocket();
    if (!socket) return;

    const handleRealtimeRefresh = () => {
      void hydrateWorkspace(session?.token);
    };

    for (const eventName of socketEvents) {
      socket.on(eventName, handleRealtimeRefresh);
    }

    return () => {
      for (const eventName of socketEvents) {
        socket.off(eventName, handleRealtimeRefresh);
      }
    };
  }, [authorized, session?.token, hydrateWorkspace, socketEvents]);

  return authorized;
}
