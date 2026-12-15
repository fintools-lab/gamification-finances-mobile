import { clampPercent } from '../../utils/format';

export interface SavingsGoal {
  id: string;
  name: string;
  emoji: string;
  target: number;
  saved: number;
  /** Optional `YYYY-MM-DD`. */
  deadline?: string;
}

export const goalProgress = (goal: Pick<SavingsGoal, 'target' | 'saved'>) => {
  const percent = goal.target > 0 ? clampPercent((goal.saved / goal.target) * 100) : 0;
  return {
    percent,
    remaining: Math.max(0, goal.target - goal.saved),
    reached: goal.target > 0 && goal.saved >= goal.target,
  };
};
