import { describe, expect, it } from 'vitest'
import { goal as makeGoal } from '@budget/ledger/testing/goal'
import type { Goal, GoalCadence } from '@budget/domain/types/goal.type'
import {
  celebrationText,
  goalHeading,
  goalPreview,
  goalView,
  homeGoal,
  rewardExpenseDefaults,
  rewardsInReach,
  windowLine,
} from '@/features/goals/utils/goal-screen.util'

const goal = makeGoal({
  cadence: 'monthly',
  limitCents: 100_000,
  rewardName: 'Beer',
  rewardCents: 2_050,
  spentCents: 50_000,
  currency: 'USD',
})

describe('goalView', () => {
  it('says how much is spent and what is left before the reward', () => {
    expect(goalView(goal)).toMatchObject({
      progress: 0.5,
      percent: '50%',
      spentLine: '$500.00 of $1,000.00',
      over: false,
      status: '$479.50 left before the reward is out of reach',
    })
    expect(goalView(goal).facts.map((fact) => fact.value)).toEqual([
      '$500.00',
      '$1,000.00',
      '$20.50',
      '$479.50',
    ])
  })

  it('says how far past the reward the spending is', () => {
    const view = goalView({ ...goal, spentCents: 100_000 })
    expect(view).toMatchObject({
      over: true,
      status: '$20.50 past what leaves room for the reward',
    })
    expect(view.facts.at(-1)?.value).toBe('$0.00')
  })

  it('copes with no limit', () => {
    expect(goalView({ ...goal, limitCents: 0 }).progress).toBe(0)
  })
})

describe('homeGoal', () => {
  const slot = {
    cadence: 'monthly' as const,
    windowStart: '2026-12-01',
    windowEnd: '2027-01-01',
  }

  it('shows the first current goal, or a nudge to set one', () => {
    expect(homeGoal([{ ...slot, goal }])).toEqual({
      cadence: 'monthly',
      title: 'Beer',
      line: '$500.00 of $1,000.00 · 50%',
      progress: 0.5,
    })
    expect(homeGoal([{ ...slot, goal: null }]).title).toBe('Set a goal')
  })
})

describe('rewardsInReach', () => {
  const slot = (cadence: GoalCadence, held: Goal | null) => ({
    cadence,
    windowStart: '2026-12-01',
    windowEnd: '2027-01-01',
    goal: held,
  })

  it('adds up the rewards, and those still affordable', () => {
    const lost = { ...goal, rewardCents: 5_000, spentCents: 99_000 }
    expect(
      rewardsInReach([
        slot('monthly', goal),
        slot('half-yearly', lost),
        slot('yearly', null),
      ]),
    ).toEqual({
      count: 2,
      totalCents: 7_050,
      inReachCents: 2_050,
      currency: 'USD',
    })
  })

  it('is nothing without goals', () => {
    expect(rewardsInReach([])).toMatchObject({ count: 0, totalCents: 0 })
  })
})

describe('goalPreview', () => {
  const window = { windowEnd: '2027-01-01' }
  const preview = (limit: string, rewardAmount: string, rewardName = 'Beer') =>
    goalPreview({ limit, rewardAmount, rewardName }, window, 'USD', 'en-US')

  it('says what may be spent to leave room for the reward', () => {
    expect(preview('1000', '20.50')).toBe(
      "Spend $979.50 or less until Dec 31 and there's room for Beer.",
    )
    expect(preview('1000', '', ' ')).toContain('room for your reward')
  })

  it('asks for what is missing or impossible', () => {
    expect(preview('', '20')).toBe('Enter a limit to see your plan.')
    expect(preview('20', '20')).toMatch(/cost less than the limit/)
  })
})

describe('goal copy', () => {
  it('names the window and its last day', () => {
    expect(
      windowLine({ cadence: 'monthly', windowEnd: '2027-01-01' }, 'en-US'),
    ).toBe('Monthly · until Dec 31')
  })

  it('names the cadence', () => {
    expect(goalHeading(goal)).toMatch(/^Monthly · /)
    expect(celebrationText(goal)).toBe(
      'You kept your monthly spending under $1,000.00, with $500.00 to spare for Beer ($20.50).',
    )
  })

  it('prefills the reward as an expense', () => {
    expect(rewardExpenseDefaults(goal)).toEqual({
      amount: '20.5',
      type: 'expense',
      note: 'Beer',
    })
  })
})
