import React from 'react';
import { StyleSheet, View } from 'react-native';

import { useTheme } from '../theme';
import { AppText } from './AppText';
import { ProgressBar } from './ProgressBar';

export interface XPProgressBarProps {
  current: number;
  max: number;
  level: number;
}

/** "Lv. 4 → 5 · 120 / 400 XP" with the xp-colored bar, like the web. */
export const XPProgressBar = ({ current, max, level }: XPProgressBarProps) => {
  const { colors, fonts } = useTheme();
  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <AppText variant="caption" color="mutedForeground">
          Lv. {level} → {level + 1}
        </AppText>
        <AppText variant="caption" style={{ fontFamily: fonts.mono }}>
          {current} / {max} XP
        </AppText>
      </View>
      <ProgressBar
        percent={max > 0 ? (current / max) * 100 : 0}
        color={colors.xp}
        height={10}
        accessibilityLabel={`Level ${level} progress`}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
});
