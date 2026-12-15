import type { Goal } from '@budget/domain/types/goal.type'

// Goal fixture for the adapter tests: a met monthly goal by default.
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
