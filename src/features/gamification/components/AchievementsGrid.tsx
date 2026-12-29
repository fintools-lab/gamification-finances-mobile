import React from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, Card } from '@/components/ui';
import { useTheme } from '@/shared/theme';

import { usePlayerProgress } from '../hooks/usePlayerProgress';

/** Every achievement; locked ones are dimmed. */
export const AchievementsGrid = () => {
  const { colors } = useTheme();
  const { progress } = usePlayerProgress();
  return (
    <Card title="Achievements">
      <View style={styles.grid}>
        {progress.achievements.map(a => (
          <View
            key={a.id}
            accessibilityLabel={`${a.title}${a.unlocked ? ', unlocked' : ', locked'}`}
            style={[styles.item, { borderColor: colors.border, opacity: a.unlocked ? 1 : 0.45 }]}>
            <AppText variant="title">{a.emoji}</AppText>
            <AppText variant="label" style={styles.center}>
              {a.title}
            </AppText>
            <AppText variant="caption" color="mutedForeground" style={styles.center}>
              {a.description}
            </AppText>
          </View>
        ))}
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  item: {
    width: '31%',
    flexGrow: 1,
    alignItems: 'center',
    gap: 4,
    padding: 10,
    borderWidth: 1,
    borderRadius: 12,
  },
  center: { textAlign: 'center' },
});
