import { describe, expect, it } from 'vitest'
import {
  defaultCustomRange,
  donutSlices,
  moveRange,
  weekBars,
} from '@/features/reports/utils/report-screen.util'

describe('custom range', () => {
  it('starts as the last 30 days', () => {
    expect(defaultCustomRange('2026-11-30')).toEqual({
      from: '2026-11-01',
      to: '2026-11-30',
    })
  })

  it('never lets the ends cross', () => {
    const range = { from: '2026-11-05', to: '2026-11-10' }
    expect(moveRange(range, 'from', '2026-11-07').to).toBe('2026-11-10')
    expect(moveRange(range, 'from', '2026-11-20')).toEqual({
      from: '2026-11-20',
      to: '2026-11-20',
    })
    expect(moveRange(range, 'to', '2026-11-08').from).toBe('2026-11-05')
    expect(moveRange(range, 'to', '2026-11-01')).toEqual({
      from: '2026-11-01',
      to: '2026-11-01',
    })
  })
})

describe('weekBars', () => {
  const week = (incomeCents: number, expensesCents: number) => ({
    weekStart: `w-${incomeCents}`,
    weekEnd: '',
    incomeCents,
    expensesCents,
  })

  it('draws each bar as a share of the tallest', () => {
    const bars = weekBars([week(1000, 500), week(0, 250)])
    expect(bars.map((b) => [b.label, b.income, b.expenses])).toEqual([
      ['Wk 1', 1, 0.5],
      ['Wk 2', 0, 0.25],
    ])
  })

  it('draws nothing when nothing happened', () => {
    expect(weekBars([week(0, 0)])[0]).toMatchObject({ income: 0, expenses: 0 })
  })
})

describe('donutSlices', () => {
  it('lays the categories end to end around the circle', () => {
    const slices = donutSlices(
      [
        { categoryId: 'a', amountCents: 750 },
        { categoryId: null, amountCents: 250 },
      ],
      100,
    )
    expect(
      slices.map((s) => [s.key, s.percentLabel, s.length, s.offset]),
    ).toEqual([
      ['a', '75%', 75, 0],
      ['uncategorized', '25%', 25, 75],
    ])
  })

  it('never calls a real amount 0%', () => {
    const [, sliver] = donutSlices(
      [
        { categoryId: 'a', amountCents: 9999 },
        { categoryId: 'b', amountCents: 1 },
      ],
      100,
    )
    expect(sliver.percentLabel).toBe('<1%')
  })

  it('copes with an empty total', () => {
    expect(
      donutSlices([{ categoryId: 'a', amountCents: 0 }], 100)[0].length,
    ).toBe(0)
  })
})
