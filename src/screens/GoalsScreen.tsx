import React from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, Badge, Button, Card, Money, ProgressBar, Screen } from '../components';
import { goalProgress } from '../features/goals';
import { useGoalsStore } from '../store/goalsStore';
import { useTheme } from '../theme';

const QUICK_CONTRIBUTION = 500;

export const GoalsScreen = () => {
  const { colors } = useTheme();
  const goals = useGoalsStore(s => s.goals);
  const contribute = useGoalsStore(s => s.contribute);
  const reached = goals.filter(g => goalProgress(g).reached).length;

  return (
    <Screen title="Goals" subtitle={`${reached} of ${goals.length} goals reached`}>
      {goals.map(goal => {
        const p = goalProgress(goal);
        return (
          <Card key={goal.id} testID={`goal-${goal.id}`}>
            <View style={styles.gap}>
              <View style={styles.between}>
                <AppText variant="heading">
                  {goal.emoji} {goal.name}
                </AppText>
                {p.reached ? (
                  <Badge tone="income" label="🏆 Done" />
                ) : (
                  <Badge tone="xp" label={`${Math.round(p.percent)}%`} />
                )}
              </View>
              <ProgressBar
                percent={p.percent}
                color={p.reached ? colors.income : colors.savings}
                height={10}
                accessibilityLabel={`${goal.name} progress`}
              />
              <View style={styles.between}>
                <AppText variant="caption" color="mutedForeground">
                  <Money amount={goal.saved} color="foreground" /> of{' '}
                  <Money amount={goal.target} color="mutedForeground" />
                </AppText>
                {!p.reached ? (
                  <AppText variant="caption" color="mutedForeground">
                    <Money amount={p.remaining} color="mutedForeground" /> to go
                  </AppText>
                ) : null}
              </View>
              {!p.reached ? (
                <Button
                  variant="secondary"
                  label={`Add $${QUICK_CONTRIBUTION}`}
                  onPress={() => contribute(goal.id, QUICK_CONTRIBUTION)}
                />
              ) : null}
            </View>
          </Card>
        );
      })}
      <AppText variant="caption" color="mutedForeground" style={styles.note}>
        Goals are stored on this device for now — the API doesn't have a goals endpoint yet.
      </AppText>
    </Screen>
  );
};

const styles = StyleSheet.create({
  gap: { gap: 10 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  note: { textAlign: 'center' },
});
