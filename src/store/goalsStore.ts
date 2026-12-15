import { create } from 'zustand';

import { mockGoals } from '../api/mocks/data';
import type { SavingsGoal } from '../features/goals/model';

interface GoalsState {
  goals: SavingsGoal[];
  addGoal: (goal: Omit<SavingsGoal, 'id' | 'saved'>) => void;
  contribute: (id: string, amount: number) => void;
}

/**
 * Savings goals are client-side for now: the API has no goals resource yet
 * (only a single savingsGoal number on the profile in older versions).
 * Seeded with sample goals; move to react-query once the endpoint exists.
 */
export const useGoalsStore = create<GoalsState>(set => ({
  goals: mockGoals,
  addGoal: goal =>
    set(s => ({
      goals: [...s.goals, { ...goal, id: `goal-${Date.now()}`, saved: 0 }],
    })),
  contribute: (id, amount) =>
    set(s => ({
      goals: s.goals.map(g => (g.id === id ? { ...g, saved: Math.max(0, g.saved + amount) } : g)),
    })),
}));
