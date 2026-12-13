export const palette = {
  deepForestGreen: '#176B45',
  freshGreen: '#2E9D63',
  warmOrange: '#FF9F43',
  primary: '#176B45',
  onPrimary: '#FFFFFF',
  primaryContainer: '#C0FFD6',
  onPrimaryContainer: '#002111',
  primarySoft: '#E9F4E9',
  secondary: '#2E9D63',
  onSecondary: '#00210F',
  secondaryContainer: '#C1FFD3',
  onSecondaryContainer: '#00210F',
  accent: '#FF9F43',
  onAccent: '#2E1500',
  accentContainer: '#FFEEE2',
  onAccentContainer: '#2E1500',
  background: '#F7F9F6',
  onBackground: '#202820',
  surface: '#FFFFFF',
  onSurface: '#202820',
  surfaceContainerLow: '#F7FEF5',
  surfaceContainer: '#EBF3E9',
  surfaceContainerHigh: '#DDE5DB',
  onSurfaceVariant: '#586059',
  outline: '#788078',
  outlineVariant: '#DDE5DB',
  success: '#176B45',
  onSuccess: '#FFFFFF',
  warning: '#FF9F43',
  onWarning: '#2E1500',
  error: '#BA1A1A',
  onError: '#FFFFFF',
  errorContainer: '#FFDAD6',
  onErrorContainer: '#410002',
} as const;

export const spacing = {
  gutterXs: 4,
  gutterSm: 8,
  gutterMd: 12,
  gutterLg: 16,
  gutterXl: 24,
  section: 24,
  pageMargin: 16,
} as const;

export const radii = {
  sm: 6,
  default: 8,
  md: 10,
  lg: 12,
  xl: 16,
  full: 9999,
} as const;

export const motionDurations = {
  stateChange: 100,
  progressFill: 200,
  surfaceEnter: 250,
} as const;

export const cardElevation = {
  borderWidth: 1,
  borderColor: palette.outlineVariant,
  shadowColor: '#202820',
  shadowOffset: { width: 0, height: 1 },
  shadowOpacity: 0.05,
  shadowRadius: 3,
  elevation: 1,
} as const;

export const MAX_MOBILE_FRAME_WIDTH = 430;
