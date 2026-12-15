import React from 'react';
import { StyleSheet, View } from 'react-native';

import { useTheme, type ColorTokens } from '../theme';
import { AppText } from './AppText';
import { Money } from './Money';

export const StatTile = ({
  label,
  amount,
  color,
}: {
  label: string;
  amount: number;
  color?: keyof ColorTokens;
}) => {
  const { colors, radius } = useTheme();
  return (
    <View
      style={[
        styles.tile,
        { backgroundColor: colors.card, borderColor: colors.border, borderRadius: radius.xl },
      ]}>
      <AppText variant="caption" color="mutedForeground">
        {label}
      </AppText>
      <Money amount={amount} color={color} />
    </View>
  );
};

const styles = StyleSheet.create({
  tile: { flex: 1, padding: 14, gap: 4, borderWidth: StyleSheet.hairlineWidth },
});
