import type { CurrentGoalWindow, Goal } from '@budget/domain/types/goal.type'

// Goal fixtures for the goals tests: a met monthly goal by default.
export function goal(overrides: Partial<Goal> = {}): Goal {
  return {
    id: 'goal-1',
    cadence: 'monthly',
    windowStart: '2026-11-01',
    windowEnd: '2026-12-01',
    limitCents: 60000,
    rewardName: 'Beer',
    rewardCents: 2000,
    currency: 'NZD',
    spentCents: 54000,
    status: 'met',
    celebratedAt: null,
    createdAt: '2026-11-17T00:00:00+00:00',
    updatedAt: '2026-11-17T00:00:00+00:00',
    ...overrides,
  }
}

/** A current window, with `limitCents` for a goal or null for none. */
export function currentWindow(
  cadence: Goal['cadence'],
  limitCents: number | null,
): CurrentGoalWindow {
  return {
    cadence,
    windowStart: '2026-07-01',
    windowEnd: '2027-01-01',
    goal:
      limitCents === null
        ? null
        : goal({ id: `goal-${cadence}`, cadence, limitCents }),
  }
}
