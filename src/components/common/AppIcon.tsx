import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import type { ComponentProps } from 'react';
import { palette } from '@/theme/tokens';

type MciGlyphName = ComponentProps<typeof MaterialCommunityIcons>['name'];
type MiGlyphName = ComponentProps<typeof MaterialIcons>['name'];

interface IconDefinition {
  family: 'mi' | 'mci';
  outlinedGlyph: string;
  filledGlyph?: string;
}

const ICON_REGISTRY: Record<string, IconDefinition> = {
  home: { family: 'mci', outlinedGlyph: 'home-outline', filledGlyph: 'home' },
  category: { family: 'mci', outlinedGlyph: 'shape-outline', filledGlyph: 'shape' },
  groups: { family: 'mci', outlinedGlyph: 'account-group-outline', filledGlyph: 'account-group' },
  group: { family: 'mci', outlinedGlyph: 'account-group-outline', filledGlyph: 'account-group' },
  receipt_long: { family: 'mci', outlinedGlyph: 'receipt-text-outline', filledGlyph: 'receipt-text' },
  person: { family: 'mci', outlinedGlyph: 'account-outline', filledGlyph: 'account' },
  inventory_2: { family: 'mci', outlinedGlyph: 'package-variant-closed', filledGlyph: 'package-variant' },
  local_shipping: { family: 'mci', outlinedGlyph: 'truck-delivery-outline', filledGlyph: 'truck-delivery' },
  account_balance_wallet: { family: 'mci', outlinedGlyph: 'wallet-outline', filledGlyph: 'wallet' },
  bar_chart: { family: 'mi', outlinedGlyph: 'bar-chart', filledGlyph: 'bar-chart' },
  apps: { family: 'mci', outlinedGlyph: 'view-grid-outline', filledGlyph: 'view-grid' },
  campaign: { family: 'mci', outlinedGlyph: 'bullhorn-outline', filledGlyph: 'bullhorn' },
  apartment: { family: 'mci', outlinedGlyph: 'office-building-outline', filledGlyph: 'office-building' },
  nutrition: { family: 'mci', outlinedGlyph: 'food-apple-outline', filledGlyph: 'food-apple' },
  grocery: { family: 'mci', outlinedGlyph: 'basket-outline', filledGlyph: 'basket' },
  storefront: { family: 'mci', outlinedGlyph: 'storefront-outline', filledGlyph: 'storefront' },
  notifications: { family: 'mci', outlinedGlyph: 'bell-outline', filledGlyph: 'bell' },
  verified: { family: 'mi', outlinedGlyph: 'verified-user', filledGlyph: 'verified' },
  shield: { family: 'mci', outlinedGlyph: 'shield-outline', filledGlyph: 'shield' },
  rice_bowl: { family: 'mi', outlinedGlyph: 'rice-bowl', filledGlyph: 'rice-bowl' },
  oil_barrel: { family: 'mci', outlinedGlyph: 'barrel-outline', filledGlyph: 'barrel' },
  cookie: { family: 'mci', outlinedGlyph: 'cookie-outline', filledGlyph: 'cookie' },
  bakery_dining: { family: 'mi', outlinedGlyph: 'bakery-dining', filledGlyph: 'bakery-dining' },
  water_drop: { family: 'mi', outlinedGlyph: 'water-drop', filledGlyph: 'water-drop' },
  eco: { family: 'mi', outlinedGlyph: 'eco', filledGlyph: 'eco' },
  local_cafe: { family: 'mi', outlinedGlyph: 'local-cafe', filledGlyph: 'local-cafe' },
  cleaning_services: { family: 'mi', outlinedGlyph: 'cleaning-services', filledGlyph: 'cleaning-services' },
  spa: { family: 'mi', outlinedGlyph: 'spa', filledGlyph: 'spa' },
  qr_code_scanner: { family: 'mi', outlinedGlyph: 'qr-code-scanner', filledGlyph: 'qr-code-scanner' },
  qr_code_2: { family: 'mi', outlinedGlyph: 'qr-code-2', filledGlyph: 'qr-code-2' },
  two_wheeler: { family: 'mi', outlinedGlyph: 'two-wheeler', filledGlyph: 'two-wheeler' },
  turn_right: { family: 'mi', outlinedGlyph: 'turn-right', filledGlyph: 'turn-right' },
  my_location: { family: 'mi', outlinedGlyph: 'my-location', filledGlyph: 'my-location' },
  how_to_reg: { family: 'mi', outlinedGlyph: 'how-to-reg', filledGlyph: 'how-to-reg' },
  currency_rupee: { family: 'mi', outlinedGlyph: 'currency-rupee', filledGlyph: 'currency-rupee' },
  support_agent: { family: 'mi', outlinedGlyph: 'support-agent', filledGlyph: 'support-agent' },
  power_settings_new: { family: 'mi', outlinedGlyph: 'power-settings-new', filledGlyph: 'power-settings-new' },
  whatsapp: { family: 'mci', outlinedGlyph: 'whatsapp', filledGlyph: 'whatsapp' },
};

interface AppIconProps {
  name: string;
  size?: number;
  color?: string;
  filled?: boolean;
}

/** Resolves a Stitch Material symbol token to the matching Expo vector glyph. */
export function AppIcon({
  name,
  size = 20,
  color = palette.onSurface,
  filled = false,
}: AppIconProps) {
  const iconEntry = ICON_REGISTRY[name];
  if (iconEntry) {
    const resolvedGlyph =
      filled && iconEntry.filledGlyph ? iconEntry.filledGlyph : iconEntry.outlinedGlyph;
    if (iconEntry.family === 'mci') {
      return (
        <MaterialCommunityIcons name={resolvedGlyph as MciGlyphName} size={size} color={color} />
      );
    }
    return <MaterialIcons name={resolvedGlyph as MiGlyphName} size={size} color={color} />;
  }

  const fallbackGlyph = name.replace(/_/g, '-') as MiGlyphName;
  return <MaterialIcons name={fallbackGlyph} size={size} color={color} />;
}
