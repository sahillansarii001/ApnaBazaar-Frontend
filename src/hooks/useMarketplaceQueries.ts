import { useQuery } from '@tanstack/react-query';
import { buildingAdminService } from '@/services/buildingAdminService';
import { customerService } from '@/services/customerService';
import { deliveryService } from '@/services/deliveryService';
import { superAdminService } from '@/services/superAdminService';
import { vendorService } from '@/services/vendorService';
import { useSessionStore } from '@/store/sessionStore';

export function useCustomerCatalogQuery() {
  const token = useSessionStore((state) => state.session?.token);
  return useQuery({
    queryKey: ['customer', 'catalog', token],
    queryFn: () => customerService.fetchCatalog(token),
  });
}

export function useVendorDashboardQuery() {
  const token = useSessionStore((state) => state.session?.token);
  return useQuery({
    queryKey: ['vendor', 'dashboard', token],
    queryFn: () => vendorService.fetchDashboard(token),
  });
}

export function useDeliveryWorkspaceQuery() {
  const token = useSessionStore((state) => state.session?.token);
  return useQuery({
    queryKey: ['delivery', 'workspace', token],
    queryFn: () => deliveryService.fetchWorkspace(token),
  });
}

export function useSuperAdminOverviewQuery() {
  const token = useSessionStore((state) => state.session?.token);
  return useQuery({
    queryKey: ['super-admin', 'overview', token],
    queryFn: () => superAdminService.fetchOverview(token),
  });
}

export function useBuildingAdminQuery() {
  const token = useSessionStore((state) => state.session?.token);
  return useQuery({
    queryKey: ['building-admin', 'dashboard', token],
    queryFn: () => buildingAdminService.fetchBuildingState(token),
  });
}
