import React from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText, Badge, Button, Card, Money, ProgressBar } from '@/components/ui';
import { useTheme } from '@/shared/theme';

import { goalProgress, type SavingsGoal } from '../model/goalProgress';
import { useGoalsStore } from '../store/goalsStore';

const QUICK_CONTRIBUTION = 500;

/** One goal: progress, amounts, and a quick "add $500" button until it's reached. */
export const GoalCard = ({ goal }: { goal: SavingsGoal }) => {
  const { colors } = useTheme();
  const contribute = useGoalsStore(s => s.contribute);
  const p = goalProgress(goal);
  return (
    <Card testID={`goal-${goal.id}`}>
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
};

const styles = StyleSheet.create({
  gap: { gap: 10 },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
});
