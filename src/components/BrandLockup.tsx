import { StyleSheet, Text, View } from 'react-native';
import { palette } from '@/theme/tokens';
import { typography } from '@/theme/typography';

interface BrandLockupProps {
  size?: 'compact' | 'large';
  showTagline?: boolean;
}

export function BrandLockup({ size = 'compact', showTagline = false }: BrandLockupProps) {
  const isLarge = size === 'large';

  return (
    <View>
      <View style={styles.row}>
        <Text
          style={[
            isLarge ? typography.displayLgMobile : typography.titleMd,
            styles.latin,
            isLarge && styles.latinLarge,
          ]}
        >
          Apna
        </Text>
        <Text
          style={[
            typography.hindiBrand,
            styles.hindi,
            isLarge && styles.hindiLarge,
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
  row: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  latin: {
    color: palette.primary,
    fontWeight: '700',
  },
  latinLarge: {
    fontSize: 28,
    lineHeight: 34,
  },
  hindi: {
    color: palette.primary,
  },
  hindiLarge: {
    fontSize: 28,
    lineHeight: 34,
  },
  tagline: {
    color: palette.onSurfaceVariant,
    marginTop: 2,
  },
});
