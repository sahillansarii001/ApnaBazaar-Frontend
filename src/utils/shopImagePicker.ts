import { Platform } from 'react-native';

export interface SelectedShopImage {
  previewUri: string;
  dataUrl: string;
  fileName: string;
}

function pickWebFile(defaultFileName = 'photo.jpg'): Promise<SelectedShopImage | null> {
  return new Promise((resolve) => {
    if (typeof document === 'undefined') {
      resolve(null);
      return;
    }
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e: Event) => {
      const target = e.target as HTMLInputElement;
      const file = target.files?.[0];
      if (!file) {
        resolve(null);
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        resolve({
          previewUri: URL.createObjectURL(file),
          dataUrl: String(reader.result ?? ''),
          fileName: file.name || defaultFileName,
        });
      };
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(file);
    };
    input.click();
  });
}

export async function pickOptionalPhoto(options?: {
  aspect?: [number, number];
  defaultFileName?: string;
  permissionMessage?: string;
}): Promise<SelectedShopImage | null> {
  if (Platform.OS === 'web' || typeof window !== 'undefined') {
    return pickWebFile(options?.defaultFileName ?? 'photo.jpg');
  }

  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const ImagePicker = require('expo-image-picker');
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (permission.status !== ImagePicker.PermissionStatus.GRANTED) {
      throw new Error(
        options?.permissionMessage ?? 'Photo library permission is required to upload an image.'
      );
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: options?.aspect ?? [16, 10],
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
      fileName: asset.fileName ?? options?.defaultFileName ?? 'photo.jpg',
    };
  } catch (error) {
    if (error instanceof Error && error.message.includes('permission')) {
      throw error;
    }
    return pickWebFile(options?.defaultFileName ?? 'photo.jpg');
  }
}

export function pickOptionalShopImage(): Promise<SelectedShopImage | null> {
  return pickOptionalPhoto({
    aspect: [16, 10],
    defaultFileName: 'shop-cover.jpg',
    permissionMessage: 'Photo library permission is required to upload a shop image.',
  });
}
