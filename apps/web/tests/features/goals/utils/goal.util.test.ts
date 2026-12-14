import { describe, expect, it } from 'vitest'
import { currentWindow, goal } from '../../../helpers/goal.ts'
import {
  fitWarnings,
  formatGoalWindow,
  lastGoalOf,
  leftBeforeRewardCents,
  spareCents,
} from '#/features/goals/utils/goal.util.ts'

describe('fitWarnings', () => {
  const windows = [
    currentWindow('monthly', null),
    currentWindow('half-yearly', 300000),
    currentWindow('yearly', 700000),
  ]

  it('is empty when the limits fit together', () => {
    expect(fitWarnings(windows, 'monthly', 50000)).toEqual([])
  })

  it('warns when six months add up to more than the half-year', () => {
    expect(fitWarnings(windows, 'monthly', 50001)).toEqual([
      'Your monthly goals add up to more than your half-yearly one.',
    ])
  })

  it('warns about the year too when the monthly limit is far over', () => {
    expect(fitWarnings(windows, 'monthly', 60000)).toHaveLength(2)
  })

  it('checks a larger goal against the smaller ones that exist', () => {
    expect(fitWarnings(windows, 'yearly', 500000)).toEqual([
      'Your half-yearly goals add up to more than your yearly one.',
    ])
  })

  it('ignores goals that do not exist', () => {
    const onlyMonthly = [
      currentWindow('monthly', null),
      currentWindow('half-yearly', null),
      currentWindow('yearly', null),
    ]
    expect(fitWarnings(onlyMonthly, 'monthly', 99999999)).toEqual([])
  })

  it('compares against the edited limit, not the saved one', () => {
    expect(fitWarnings(windows, 'half-yearly', 250000)).toEqual([])
  })
})

describe('amounts', () => {
  it('leaves what can be spent before the reward is out of reach', () => {
    expect(leftBeforeRewardCents(goal({ spentCents: 31500 }))).toBe(26500)
    expect(leftBeforeRewardCents(goal({ spentCents: 59000 }))).toBe(-1000)
  })

  it('spares what is left under the limit', () => {
    expect(spareCents(goal({ spentCents: 54000 }))).toBe(6000)
  })
})

describe('formatGoalWindow', () => {
  it('shows the exclusive end as the day before', () => {
    expect(
      formatGoalWindow({ windowStart: '2026-11-01', windowEnd: '2026-12-01' }),
    ).toMatch(/30/)
  })
})

describe('lastGoalOf', () => {
  it('finds the newest earlier goal of the same cadence', () => {
    const history = [
      goal({ id: 'y', cadence: 'yearly', windowStart: '2025-01-01' }),
      goal({ id: 'm2', windowStart: '2026-10-01' }),
      goal({ id: 'm1', windowStart: '2026-09-01' }),
    ]
    expect(lastGoalOf(history, 'monthly', '2026-11-01')?.id).toBe('m2')
    expect(lastGoalOf(history, 'half-yearly', '2026-07-01')).toBeNull()
  })
})
