import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import { stitchImages } from '@/constants/stitchImages';

interface BrandLockupProps {
  size?: 'compact' | 'large';
  showTagline?: boolean;
}

export function BrandLockup({ size = 'compact' }: BrandLockupProps) {
  const isLargeLockup = size === 'large';

  return (
    <View
      style={isLargeLockup ? styles.largeFrame : styles.compactFrame}
      accessibilityLabel="Apna Bazaar — Har Zaroorat Ka Ek Bazaar"
      accessible
    >
      <Image
        source={stitchImages.brandLogo}
        style={styles.logoImage}
        contentFit="contain"
        transition={120}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  compactFrame: {
    width: 78,
    height: 56,
  },
  largeFrame: {
    width: 192,
    height: 140,
  },
  logoImage: {
    width: '100%',
    height: '100%',
  },
});
