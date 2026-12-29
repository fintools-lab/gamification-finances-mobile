import {
  computeAchievements,
  computeProgress,
  computeStreak,
  computeXp,
  hasActivityToday,
  levelFromXp,
} from './progress';

describe('levelFromXp', () => {
  it('starts at level 1 with 0 XP', () => {
    expect(levelFromXp(0)).toMatchObject({
      level: 1,
      xpIntoLevel: 0,
      xpForNextLevel: 100,
      percent: 0,
    });
  });

  it('levels up on the 100 · n curve', () => {
    expect(levelFromXp(99).level).toBe(1);
    expect(levelFromXp(100)).toMatchObject({ level: 2, xpIntoLevel: 0, xpForNextLevel: 200 });
    expect(levelFromXp(350)).toMatchObject({ level: 3, xpIntoLevel: 50, xpForNextLevel: 300 });
  });

  it('treats negative XP as zero', () => {
    expect(levelFromXp(-50)).toMatchObject({ level: 1, totalXp: 0 });
  });
});

describe('computeXp', () => {
  it('gives 10 XP per transaction plus 1 per $100 saved', () => {
    expect(computeXp(3, 1050)).toBe(30 + 10);
  });

  it('does not take XP away for a negative balance', () => {
    expect(computeXp(2, -5000)).toBe(20);
  });
});

describe('computeStreak', () => {
  const now = new Date(2026, 4, 10, 18, 0);
  const day = (d: number) => new Date(2026, 4, d, 12).toISOString();

  it('counts consecutive days ending today', () => {
    expect(computeStreak([day(10), day(9), day(8), day(6)], now)).toBe(3);
  });

  it('keeps the streak alive when today has no activity yet', () => {
    expect(computeStreak([day(9), day(8)], now)).toBe(2);
  });

  it('is 0 when the last activity was 2+ days ago', () => {
    expect(computeStreak([day(7)], now)).toBe(0);
  });

  it('counts several transactions on one day once', () => {
    expect(computeStreak([day(10), day(10), day(10)], now)).toBe(1);
  });
});

describe('achievements', () => {
  it('unlocks by thresholds', () => {
    const list = computeAchievements({ transactionCount: 1, streak: 7, level: 2, savingsRate: 25 });
    const unlocked = list.filter(a => a.unlocked).map(a => a.id);
    expect(unlocked).toEqual(['first-step', 'on-fire', 'saver']);
  });
});

describe('hasActivityToday', () => {
  const now = new Date(2026, 4, 10, 18, 0);
  it('is true when something was logged today', () => {
    expect(hasActivityToday([new Date(2026, 4, 10, 8).toISOString()], now)).toBe(true);
  });
  it('is false when the last activity was yesterday', () => {
    expect(hasActivityToday([new Date(2026, 4, 9, 23).toISOString()], now)).toBe(false);
  });
});

it('marks the streak at risk when today has no activity yet', () => {
  const p = computeProgress({
    transactions: [{ date: new Date(2026, 4, 9, 12).toISOString() }],
    transactionCount: 1,
    netBalance: 0,
    savingsRate: 0,
    now: new Date(2026, 4, 10, 18, 0),
  });
  expect(p.streak).toBe(1);
  expect(p.streakAtRisk).toBe(true);
});

it('computeProgress combines level, streak and achievements', () => {
  const now = new Date(2026, 4, 10, 18, 0);
  const p = computeProgress({
    transactions: [{ date: new Date(2026, 4, 10, 9).toISOString() }],
    transactionCount: 12,
    netBalance: 2500,
    savingsRate: 10,
    now,
  });
  expect(p.totalXp).toBe(145);
  expect(p.level).toBe(2);
  expect(p.streak).toBe(1);
});
