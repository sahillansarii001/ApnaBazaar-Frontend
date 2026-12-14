import type { UserRole } from '@/types/domain';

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
