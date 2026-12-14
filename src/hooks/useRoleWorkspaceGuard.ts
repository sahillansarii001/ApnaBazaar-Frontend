import { useEffect } from 'react';
import { isPartnerApprovalPending } from '@/constants/roleRoutes';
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

  const authorized = session
    ? session.role === requiredRole && !isPartnerApprovalPending(session)
    : allowGuest;

  useEffect(() => {
    if (!authorized) return;
    void hydrateWorkspace(session?.token);
  }, [authorized, session?.token, hydrateWorkspace]);

  useEffect(() => {
    if (!authorized || !session?.token || socketEvents.length === 0) {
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
