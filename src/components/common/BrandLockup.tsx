import { StyleSheet, Text, View } from 'react-native';
import { palette } from '@/theme/tokens';
import { typography } from '@/theme/typography';

interface BrandLockupProps {
  size?: 'compact' | 'large';
  showTagline?: boolean;
}

export function BrandLockup({ size = 'compact', showTagline = false }: BrandLockupProps) {
  const isLargeLockup = size === 'large';

  return (
    <View>
      <View style={styles.brandWordmarkRow}>
        <Text
          style={[
            isLargeLockup ? typography.displayLgMobile : typography.titleMd,
            styles.latinWordmark,
            isLargeLockup && styles.latinWordmarkLarge,
          ]}
        >
          Apna
        </Text>
        <Text
          style={[
            typography.hindiBrand,
            styles.hindiWordmark,
            isLargeLockup && styles.hindiWordmarkLarge,
          ]}
        >
          बाजार
        </Text>
      </View>
      {showTagline ? (
        <Text style={[typography.bodySm, styles.tagline]}>Har Zaroorat Ka Ek Bazaar</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  brandWordmarkRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  latinWordmark: {
    color: palette.primary,
    fontWeight: '700',
  },
  latinWordmarkLarge: {
    fontSize: 28,
    lineHeight: 34,
  },
  hindiWordmark: {
    color: palette.primary,
  },
  hindiWordmarkLarge: {
    fontSize: 28,
    lineHeight: 34,
  },
  tagline: {
    color: palette.onSurfaceVariant,
    marginTop: 2,
  },
});
