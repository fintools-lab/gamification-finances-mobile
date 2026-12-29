import React from 'react';
import { StyleSheet } from 'react-native';

import { AppText, Screen } from '@/components/ui';
import { GoalCard, goalProgress, useGoalsStore } from '@/features/goals';

const GoalsScreen = () => {
  const goals = useGoalsStore(s => s.goals);
  const reached = goals.filter(g => goalProgress(g).reached).length;
  return (
    <Screen title="Goals" subtitle={`${reached} of ${goals.length} goals reached`}>
      {goals.map(goal => (
        <GoalCard key={goal.id} goal={goal} />
      ))}
      <AppText variant="caption" color="mutedForeground" style={styles.note}>
        Goals are stored on this device for now — the API doesn't have a goals endpoint yet.
      </AppText>
    </Screen>
  );
};

const styles = StyleSheet.create({
  note: { textAlign: 'center' },
});

export default GoalsScreen;
