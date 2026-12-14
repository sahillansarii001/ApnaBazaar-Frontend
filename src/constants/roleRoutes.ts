import type { Href } from 'expo-router';
import type { UserRole, UserSession } from '@/types/domain';

export type RoleEntryRoute =
  | '/(customer)'
  | '/(vendor)'
  | '/(delivery)'
  | '/(super-admin)'
  | '/(building-admin)';

export const ROLE_ENTRY_ROUTES: Record<UserRole, RoleEntryRoute> = {
  customer: '/(customer)',
  vendor: '/(vendor)',
  delivery: '/(delivery)',
  'super-admin': '/(super-admin)',
  'building-admin': '/(building-admin)',
};

export function isPartnerApprovalPending(
  session: Pick<UserSession, 'role' | 'approvalStatus'> | null | undefined
): boolean {
  if (!session) return false;
  if (session.role !== 'vendor' && session.role !== 'delivery') {
    return false;
  }
  return session.approvalStatus !== 'APPROVED';
}

export function resolvePostAuthRoute(session: UserSession | null | undefined): Href {
  if (!session) return '/(auth)/role-portal';
  if (isPartnerApprovalPending(session)) {
    return '/(auth)/pending-approval';
  }
  return ROLE_ENTRY_ROUTES[session.role] ?? '/(customer)';
}
