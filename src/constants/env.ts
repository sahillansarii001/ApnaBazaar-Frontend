import Constants from 'expo-constants';
import { NativeModules, Platform } from 'react-native';

function extractDevServerHostname(): string | null {
  const manifest2Extra = (
    Constants.manifest2 as { extra?: { expoClient?: { hostUri?: string } } } | null
  )?.extra;

  const hostCandidates = [
    Constants.expoConfig?.hostUri,
    Constants.expoGoConfig?.debuggerHost,
    manifest2Extra?.expoClient?.hostUri,
    Constants.linkingUri,
    typeof NativeModules?.SourceCode?.scriptURL === 'string'
      ? (NativeModules.SourceCode.scriptURL as string)
      : undefined,
  ];

  for (const candidate of hostCandidates) {
    if (!candidate) continue;
    const withoutScheme = candidate.replace(/^[a-z]+:\/\//i, '');
    const hostPort = withoutScheme.split('/')[0] ?? '';
    const hostname = hostPort.split(':')[0]?.trim();
    if (
      hostname &&
      hostname !== 'localhost' &&
      hostname !== '127.0.0.1' &&
      !hostname.endsWith('.exp.direct')
    ) {
      return hostname;
    }
  }

  return null;
}

function resolveReachableUrl(configuredUrl: string): string {
  if (Platform.OS === 'web') {
    return configuredUrl;
  }

  const targetsLoopback =
    configuredUrl.includes('://localhost') || configuredUrl.includes('://127.0.0.1');
  if (!targetsLoopback) {
    return configuredUrl;
  }

  const lanHostname = extractDevServerHostname();
  if (lanHostname) {
    return configuredUrl
      .replace('://localhost', `://${lanHostname}`)
      .replace('://127.0.0.1', `://${lanHostname}`);
  }

  if (Platform.OS === 'android' && Constants.isDevice === false) {
    return configuredUrl
      .replace('://localhost', '://10.0.2.2')
      .replace('://127.0.0.1', '://10.0.2.2');
  }

  return configuredUrl;
}

const rawApiUrl = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';
const rawSocketUrl = process.env.EXPO_PUBLIC_SOCKET_URL ?? 'http://localhost:4000';

export const appEnv = {
  apiBaseUrl: resolveReachableUrl(rawApiUrl),
  socketUrl: resolveReachableUrl(rawSocketUrl),
  useMockData: (process.env.EXPO_PUBLIC_USE_MOCK_DATA ?? 'true') !== 'false',
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL ?? '',
  supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '',
  razorpayKeyId: process.env.EXPO_PUBLIC_RAZORPAY_KEY_ID ?? '',
  googleMapsKey: process.env.EXPO_PUBLIC_GOOGLE_MAPS_KEY ?? '',
} as const;
