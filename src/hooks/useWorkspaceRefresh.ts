import { useCallback, useState } from 'react';
import { useBuildingAdminStore } from '@/store/buildingAdminStore';
import { useCustomerStore } from '@/store/customerStore';
import { useDeliveryStore } from '@/store/deliveryStore';
import { useSessionStore } from '@/store/sessionStore';
import { useSuperAdminStore } from '@/store/superAdminStore';
import { useVendorStore } from '@/store/vendorStore';

export function useWorkspaceRefresh() {
  const session = useSessionStore((state) => state.session);
  const [refreshing, setRefreshing] = useState(false);

  const customerLoading = useCustomerStore((state) => state.isLoading);
  const vendorLoading = useVendorStore((state) => state.isLoading);
  const buildingLoading = useBuildingAdminStore((state) => state.isLoading);
  const deliveryLoading = useDeliveryStore((state) => state.isLoading);
  const superAdminLoading = useSuperAdminStore((state) => state.isLoading);

  const isLoading =
    session?.role === 'customer'
      ? customerLoading
      : session?.role === 'vendor'
        ? vendorLoading
        : session?.role === 'building-admin'
          ? buildingLoading
          : session?.role === 'delivery'
            ? deliveryLoading
            : session?.role === 'super-admin'
              ? superAdminLoading
              : false;

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const token = session?.token;
      switch (session?.role) {
        case 'customer':
          await useCustomerStore.getState().hydrateCustomerWorkspace(token);
          break;
        case 'vendor':
          await useVendorStore.getState().hydrateVendorWorkspace(token);
          break;
        case 'building-admin':
          await useBuildingAdminStore.getState().hydrateBuildingWorkspace(token);
          break;
        case 'delivery':
          await useDeliveryStore.getState().hydrateDeliveryWorkspace(token);
          break;
        case 'super-admin':
          await useSuperAdminStore.getState().hydrateAdminOverview(token);
          break;
        default:
          break;
      }
    } finally {
      setRefreshing(false);
    }
  }, [session]);

  return { refreshing, onRefresh, isLoading };
}
