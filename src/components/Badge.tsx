import React from 'react';
import { StyleSheet, View } from 'react-native';

import { useTheme, withAlpha, type ColorTokens } from '../theme';
import { AppText } from './AppText';

export interface BadgeProps {
  label: string;
  tone?: keyof Pick<
    ColorTokens,
    'level' | 'xp' | 'streak' | 'income' | 'expense' | 'savings' | 'mutedForeground'
  >;
  icon?: React.ReactNode;
}

/** Tinted pill — "Lv. 4", "🔥 5-day streak", "Income". */
export const Badge = ({ label, tone = 'level', icon }: BadgeProps) => {
  const { colors } = useTheme();
  return (
    <View style={[styles.pill, { backgroundColor: withAlpha(colors[tone], 0.15) }]}>
      {icon}
      <AppText variant="label" color={tone}>
        {label}
      </AppText>
    </View>
  );
};

export const LevelBadge = ({ level }: { level: number }) => (
  <Badge tone="level" label={`✦ Lv. ${level}`} />
);

export const StreakBadge = ({ days }: { days: number }) => (
  <Badge tone="streak" label={days > 0 ? `🔥 ${days}-day streak` : '🔥 Start a streak'} />
);

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    alignSelf: 'flex-start',
  },
});
