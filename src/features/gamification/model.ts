import type { Transaction } from '../../api/types';
import { startOfDay } from '../../utils/format';

/**
 * Gamification rules. The API doesn't track XP or levels yet, so the app
 * derives them from activity — pure functions, easy to move server-side later.
 *
 *   XP     = 10 per logged transaction + 1 per $100 of positive net balance
 *   Level  = going from level n to n+1 costs 100·n XP (100, 200, 300, …)
 *   Streak = consecutive days with ≥1 transaction, ending today
 *            (or yesterday — the streak survives until the day is over)
 *   At risk = there's a streak but nothing logged today yet
 */

export const XP_PER_TRANSACTION = 10;
export const MONEY_PER_XP = 100;

export const xpForLevel = (level: number): number => 100 * level;

export interface LevelInfo {
  level: number;
  totalXp: number;
  /** XP earned inside the current level. */
  xpIntoLevel: number;
  /** XP the current level needs in total. */
  xpForNextLevel: number;
  /** 0–100 */
  percent: number;
}

export const levelFromXp = (totalXp: number): LevelInfo => {
  let level = 1;
  let remaining = Math.max(0, Math.floor(totalXp));
  while (remaining >= xpForLevel(level)) {
    remaining -= xpForLevel(level);
    level += 1;
  }
  const xpForNextLevel = xpForLevel(level);
  return {
    level,
    totalXp: Math.max(0, Math.floor(totalXp)),
    xpIntoLevel: remaining,
    xpForNextLevel,
    percent: (remaining / xpForNextLevel) * 100,
  };
};

export const computeXp = (transactionCount: number, netBalance: number): number =>
  transactionCount * XP_PER_TRANSACTION + Math.max(0, Math.floor(netBalance / MONEY_PER_XP));

const DAY_MS = 86_400_000;

export const computeStreak = (dates: string[], now: Date = new Date()): number => {
  const days = new Set(dates.map(d => startOfDay(new Date(d)).getTime()));
  let cursor = startOfDay(now).getTime();
  if (!days.has(cursor)) cursor -= DAY_MS; // today not logged yet: count from yesterday
  let streak = 0;
  while (days.has(cursor)) {
    streak += 1;
    cursor -= DAY_MS;
  }
  return streak;
};

export interface Achievement {
  id: string;
  title: string;
  description: string;
  emoji: string;
  unlocked: boolean;
}

export const computeAchievements = (input: {
  transactionCount: number;
  streak: number;
  level: number;
  savingsRate: number;
}): Achievement[] => [
  {
    id: 'first-step',
    emoji: '👣',
    title: 'First step',
    description: 'Log your first transaction',
    unlocked: input.transactionCount >= 1,
  },
  {
    id: 'on-fire',
    emoji: '🔥',
    title: 'On fire',
    description: 'Keep a 7-day streak',
    unlocked: input.streak >= 7,
  },
  {
    id: 'bookkeeper',
    emoji: '📒',
    title: 'Bookkeeper',
    description: 'Log 50 transactions',
    unlocked: input.transactionCount >= 50,
  },
  {
    id: 'level-5',
    emoji: '⭐',
    title: 'Rising star',
    description: 'Reach level 5',
    unlocked: input.level >= 5,
  },
  {
    id: 'saver',
    emoji: '🐷',
    title: 'Saver',
    description: 'Plan a 20%+ savings rate',
    unlocked: input.savingsRate >= 20,
  },
];

/** True when at least one of `dates` falls on the same local day as `now`. */
export const hasActivityToday = (dates: string[], now: Date = new Date()): boolean => {
  const today = startOfDay(now).getTime();
  return dates.some(d => startOfDay(new Date(d)).getTime() === today);
};

export interface PlayerProgress extends LevelInfo {
  streak: number;
  /** The streak ends tonight unless something is logged today. */
  streakAtRisk: boolean;
  achievements: Achievement[];
}

export const computeProgress = (input: {
  transactions: Pick<Transaction, 'date'>[];
  transactionCount: number;
  netBalance: number;
  savingsRate: number;
  now?: Date;
}): PlayerProgress => {
  const info = levelFromXp(computeXp(input.transactionCount, input.netBalance));
  const dates = input.transactions.map(t => t.date);
  const streak = computeStreak(dates, input.now);
  return {
    ...info,
    streak,
    streakAtRisk: streak > 0 && !hasActivityToday(dates, input.now),
    achievements: computeAchievements({
      transactionCount: input.transactionCount,
      streak,
      level: info.level,
      savingsRate: input.savingsRate,
    }),
  };
};
