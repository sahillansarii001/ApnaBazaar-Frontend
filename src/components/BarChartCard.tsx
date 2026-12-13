import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { cardElevation, palette, radii, spacing } from '@/theme/tokens';
import { typography } from '@/theme/typography';

export interface BarDatum {
  label: string;
  heightPercent: number;
  color: string;
}

interface BarChartCardProps {
  title: string;
  subtitle: string;
  rightSlot?: ReactNode;
  bars: BarDatum[];
}

export function BarChartCard({ title, subtitle, rightSlot, bars }: BarChartCardProps) {
  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.titleBlock}>
          <Text style={[typography.titleMd, styles.title]}>{title}</Text>
          <Text style={[typography.bodySm, styles.subtitle]}>{subtitle}</Text>
        </View>
        {rightSlot}
      </View>

      <View style={styles.barsTrack}>
        {bars.map((bar, idx) => (
          <View key={`${bar.label}-${idx}`} style={styles.barColumn}>
            <View
              style={[
                styles.barFill,
                {
                  height: `${Math.max(8, Math.min(100, bar.heightPercent))}%`,
                  backgroundColor: bar.color,
                },
              ]}
            />
          </View>
        ))}
      </View>

      <View style={styles.labelsRow}>
        {bars.map((bar, idx) => (
          <Text key={`lbl-${bar.label}-${idx}`} style={[typography.labelSm, styles.axisLabel]}>
            {bar.label}
          </Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: palette.surface,
    borderRadius: radii.lg,
    padding: spacing.gutterMd,
    gap: spacing.gutterMd,
    ...cardElevation,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.gutterSm,
  },
  titleBlock: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    color: palette.onSurface,
  },
  subtitle: {
    color: palette.onSurfaceVariant,
  },
  barsTrack: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-around',
    gap: spacing.gutterSm,
    height: 96,
    paddingTop: 8,
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: palette.outlineVariant,
  },
  barColumn: {
    flex: 1,
    height: '100%',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  barFill: {
    width: '68%',
    maxWidth: 24,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
  },
  labelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  axisLabel: {
    flex: 1,
    textAlign: 'center',
    color: palette.onSurfaceVariant,
  },
});
