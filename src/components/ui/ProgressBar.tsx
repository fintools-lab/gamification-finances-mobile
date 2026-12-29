import React from 'react';
import { StyleSheet, View } from 'react-native';

import { useTheme, withAlpha } from '@/shared/theme';
import { clampPercent } from '@/lib/format';

export interface ProgressBarProps {
  /** 0–100 */
  percent: number;
  color?: string;
  height?: number;
  accessibilityLabel?: string;
}

export const ProgressBar = ({
  percent,
  color,
  height = 8,
  accessibilityLabel,
}: ProgressBarProps) => {
  const { colors } = useTheme();
  const fill = color ?? colors.primary;
  const pct = clampPercent(percent);
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(pct) }}
      style={[
        styles.track,
        { height, borderRadius: height, backgroundColor: withAlpha(fill, 0.15) },
      ]}>
      <View
        style={[styles.fill, { width: `${pct}%`, borderRadius: height, backgroundColor: fill }]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  track: { width: '100%', overflow: 'hidden' },
  fill: { height: '100%' },
});
