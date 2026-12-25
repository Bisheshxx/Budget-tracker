import { describe, expect, it } from 'vitest'
import { goal as makeGoal } from '@budget/ledger/testing/goal'
import {
  celebrationText,
  goalHeading,
  goalProgress,
  goalStanding,
  rewardExpenseDefaults,
} from '@/features/goals/utils/goal-screen.util'

const goal = makeGoal({
  cadence: 'monthly',
  limitCents: 100_000,
  rewardName: 'Beer',
  rewardCents: 2_050,
  spentCents: 50_000,
  currency: 'USD',
})

describe('goalProgress', () => {
  it('is the share of the limit spent', () => {
    expect(goalProgress(goal)).toBe(0.5)
    expect(goalProgress({ ...goal, limitCents: 0 })).toBe(0)
  })
})

describe('goalStanding', () => {
  it('says what is left before the reward is out of reach', () => {
    expect(goalStanding(goal)).toEqual({
      text: '$479.50 left before Beer is out of reach.',
      over: false,
    })
  })

  it('says how far past it the spending is', () => {
    expect(goalStanding({ ...goal, spentCents: 100_000 })).toEqual({
      text: '$20.50 over what leaves room for Beer.',
      over: true,
    })
  })
})

describe('goal copy', () => {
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
