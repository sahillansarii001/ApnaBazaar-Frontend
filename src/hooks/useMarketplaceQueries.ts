import { useQuery } from '@tanstack/react-query';
import { buildingAdminService } from '@/services/buildingAdminService';
import { customerService } from '@/services/customerService';
import { deliveryService } from '@/services/deliveryService';
import { superAdminService } from '@/services/superAdminService';
import { vendorService } from '@/services/vendorService';

export function useCustomerCatalogQuery() {
  return useQuery({
    queryKey: ['customer', 'catalog'],
    queryFn: customerService.fetchCatalog,
  });
}

export function useVendorDashboardQuery() {
  return useQuery({
    queryKey: ['vendor', 'dashboard'],
    queryFn: vendorService.fetchDashboard,
  });
}

export function useDeliveryWorkspaceQuery() {
  return useQuery({
    queryKey: ['delivery', 'workspace'],
    queryFn: deliveryService.fetchWorkspace,
  });
}

export function useSuperAdminOverviewQuery() {
  return useQuery({
    queryKey: ['super-admin', 'overview'],
    queryFn: superAdminService.fetchOverview,
  });
}

export function useBuildingAdminQuery() {
  return useQuery({
    queryKey: ['building-admin', 'dashboard'],
    queryFn: buildingAdminService.fetchBuildingState,
  });
}
