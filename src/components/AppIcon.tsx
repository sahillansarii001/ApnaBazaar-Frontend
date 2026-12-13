import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import type { ComponentProps } from 'react';
import { palette } from '@/theme/tokens';

type MciName = ComponentProps<typeof MaterialCommunityIcons>['name'];
type MiName = ComponentProps<typeof MaterialIcons>['name'];

interface IconSpec {
  set: 'mi' | 'mci';
  outlined: string;
  filled?: string;
}

const ICON_MAP: Record<string, IconSpec> = {
  home: { set: 'mci', outlined: 'home-outline', filled: 'home' },
  category: { set: 'mci', outlined: 'shape-outline', filled: 'shape' },
  groups: { set: 'mci', outlined: 'account-group-outline', filled: 'account-group' },
  group: { set: 'mci', outlined: 'account-group-outline', filled: 'account-group' },
  receipt_long: { set: 'mci', outlined: 'receipt-text-outline', filled: 'receipt-text' },
  person: { set: 'mci', outlined: 'account-outline', filled: 'account' },
  inventory_2: { set: 'mci', outlined: 'package-variant-closed', filled: 'package-variant' },
  local_shipping: { set: 'mci', outlined: 'truck-delivery-outline', filled: 'truck-delivery' },
  account_balance_wallet: { set: 'mci', outlined: 'wallet-outline', filled: 'wallet' },
  bar_chart: { set: 'mi', outlined: 'bar-chart', filled: 'bar-chart' },
  apps: { set: 'mci', outlined: 'view-grid-outline', filled: 'view-grid' },
  campaign: { set: 'mci', outlined: 'bullhorn-outline', filled: 'bullhorn' },
  apartment: { set: 'mci', outlined: 'office-building-outline', filled: 'office-building' },
  nutrition: { set: 'mci', outlined: 'food-apple-outline', filled: 'food-apple' },
  grocery: { set: 'mci', outlined: 'basket-outline', filled: 'basket' },
  storefront: { set: 'mci', outlined: 'storefront-outline', filled: 'storefront' },
  notifications: { set: 'mci', outlined: 'bell-outline', filled: 'bell' },
  verified: { set: 'mi', outlined: 'verified-user', filled: 'verified' },
  shield: { set: 'mci', outlined: 'shield-outline', filled: 'shield' },
  rice_bowl: { set: 'mi', outlined: 'rice-bowl', filled: 'rice-bowl' },
  oil_barrel: { set: 'mci', outlined: 'barrel-outline', filled: 'barrel' },
  cookie: { set: 'mci', outlined: 'cookie-outline', filled: 'cookie' },
  bakery_dining: { set: 'mi', outlined: 'bakery-dining', filled: 'bakery-dining' },
  water_drop: { set: 'mi', outlined: 'water-drop', filled: 'water-drop' },
  eco: { set: 'mi', outlined: 'eco', filled: 'eco' },
  local_cafe: { set: 'mi', outlined: 'local-cafe', filled: 'local-cafe' },
  cleaning_services: { set: 'mi', outlined: 'cleaning-services', filled: 'cleaning-services' },
  spa: { set: 'mi', outlined: 'spa', filled: 'spa' },
  qr_code_scanner: { set: 'mi', outlined: 'qr-code-scanner', filled: 'qr-code-scanner' },
  qr_code_2: { set: 'mi', outlined: 'qr-code-2', filled: 'qr-code-2' },
  two_wheeler: { set: 'mi', outlined: 'two-wheeler', filled: 'two-wheeler' },
  turn_right: { set: 'mi', outlined: 'turn-right', filled: 'turn-right' },
  my_location: { set: 'mi', outlined: 'my-location', filled: 'my-location' },
  how_to_reg: { set: 'mi', outlined: 'how-to-reg', filled: 'how-to-reg' },
  currency_rupee: { set: 'mi', outlined: 'currency-rupee', filled: 'currency-rupee' },
  support_agent: { set: 'mi', outlined: 'support-agent', filled: 'support-agent' },
  power_settings_new: { set: 'mi', outlined: 'power-settings-new', filled: 'power-settings-new' },
};

interface AppIconProps {
  name: string;
  size?: number;
  color?: string;
  filled?: boolean;
}

export function AppIcon({
  name,
  size = 20,
  color = palette.onSurface,
  filled = false,
}: AppIconProps) {
  const mapped = ICON_MAP[name];
  if (mapped) {
    const glyph = filled && mapped.filled ? mapped.filled : mapped.outlined;
    if (mapped.set === 'mci') {
      return <MaterialCommunityIcons name={glyph as MciName} size={size} color={color} />;
    }
    return <MaterialIcons name={glyph as MiName} size={size} color={color} />;
  }

  const normalized = name.replace(/_/g, '-') as MiName;
  return <MaterialIcons name={normalized} size={size} color={color} />;
}
