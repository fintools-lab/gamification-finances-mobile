import type { SavingsGoal } from './goalProgress';

/** Seed goals until the API has a goals resource. */
export const SAMPLE_GOALS: SavingsGoal[] = [
  {
    id: 'goal-1',
    name: 'Fondo de emergencia',
    emoji: '🛟',
    target: 60000,
    saved: 42300,
    deadline: undefined,
  },
  {
    id: 'goal-2',
    name: 'Viaje a Oaxaca',
    emoji: '🏝️',
    target: 15000,
    saved: 6200,
    deadline: undefined,
  },
  {
    id: 'goal-3',
    name: 'Laptop nueva',
    emoji: '💻',
    target: 28000,
    saved: 3500,
    deadline: undefined,
  },
];
