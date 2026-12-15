import { Platform } from 'react-native';

export interface DeviceCoordinates {
  latitude: number;
  longitude: number;
}

function getWebBrowserPosition(): Promise<DeviceCoordinates> {
  return new Promise((resolve, reject) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      reject(new Error('GPS location is not supported in this browser.'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      (geoError) => {
        if (geoError.code === geoError.PERMISSION_DENIED) {
          reject(new Error('Location permission denied. Allow location access in browser settings.'));
          return;
        }
        reject(new Error('Unable to read current GPS location. Please enter address manually.'));
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 }
    );
  });
}

export async function getCurrentDeviceCoordinates(): Promise<DeviceCoordinates> {
  if (Platform.OS === 'web' || typeof window !== 'undefined') {
    return getWebBrowserPosition();
  }

  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const Location = require('expo-location');
    const permission = await Location.requestForegroundPermissionsAsync();
    if (permission.status !== Location.PermissionStatus.GRANTED) {
      throw new Error('Location permission denied. Enable location access or enter your address manually.');
    }

    const servicesEnabled = await Location.hasServicesEnabledAsync();
    if (!servicesEnabled) {
      throw new Error('Device GPS / Location Services are turned off. Please turn them on and retry.');
    }

    const currentPosition = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });

    return {
      latitude: currentPosition.coords.latitude,
      longitude: currentPosition.coords.longitude,
    };
  } catch (error) {
    if (error instanceof Error && error.message.includes('permission')) {
      throw error;
    }
    return getWebBrowserPosition();
  }
}
