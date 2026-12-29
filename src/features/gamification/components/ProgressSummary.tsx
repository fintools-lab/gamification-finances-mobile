import { LevelBadge, StreakFlame, XpBar } from '@fintools-lab/ui-native';
import React from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';

import { usePlayerProgress } from '../hooks/usePlayerProgress';
import { XP_PER_TRANSACTION } from '../model/progress';

export interface ProgressSummaryProps {
  /** Adds "N XP total · +10 XP per transaction" under the bar. */
  showTotalXp?: boolean;
}

/** Level badge, streak flame and XP bar. Renders no card; wrap it in one. */
export const ProgressSummary = ({ showTotalXp = false }: ProgressSummaryProps) => {
  const { progress } = usePlayerProgress();
  return (
    <>
      <View style={styles.badges}>
        <LevelBadge level={progress.level} />
        <StreakFlame days={progress.streak} atRisk={progress.streakAtRisk} size="sm" />
      </View>
      <View style={styles.gap}>
        <XpBar
          current={progress.xpIntoLevel}
          max={progress.xpForNextLevel}
          level={progress.level}
        />
        {showTotalXp ? (
          <AppText variant="caption" color="mutedForeground">
            {progress.totalXp} XP total · +{XP_PER_TRANSACTION} XP per transaction you log
          </AppText>
        ) : null}
      </View>
    </>
  );
};

const styles = StyleSheet.create({
  badges: { flexDirection: 'row', gap: 8, marginBottom: 12, flexWrap: 'wrap' },
  gap: { gap: 8 },
});
