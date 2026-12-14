import * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';

export interface SelectedShopImage {
  previewUri: string;
  dataUrl: string;
  fileName: string;
}

export async function pickOptionalShopImage(): Promise<SelectedShopImage | null> {
  if (Platform.OS !== 'web') {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (permission.status !== ImagePicker.PermissionStatus.GRANTED) {
      throw new Error(
        'Photo library permission is required to upload a shop image.'
      );
    }
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [16, 10],
    quality: 0.6,
    base64: true,
  });

  if (result.canceled || !result.assets || result.assets.length === 0) {
    return null;
  }

  const asset = result.assets[0];
  const mimeType = asset.mimeType || 'image/jpeg';
  const dataUrl = asset.base64
    ? `data:${mimeType};base64,${asset.base64}`
    : asset.uri;

  return {
    previewUri: asset.uri,
    dataUrl,
    fileName: asset.fileName ?? 'shop-cover.jpg',
  };
}
