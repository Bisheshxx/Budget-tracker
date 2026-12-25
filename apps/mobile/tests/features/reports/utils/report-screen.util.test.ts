import { describe, expect, it } from 'vitest'
import type { ReportView } from '@budget/domain/types/report.type'
import {
  customRanges,
  dayBars,
  defaultCustomRange,
  donutSlices,
  moveRange,
  reportWindow,
  sliceAt,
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
    weekStart: '2026-12-01',
    weekEnd: '2026-12-08',
    incomeCents,
    expensesCents,
  })

  it('draws every bar to the scale of the tallest', () => {
    const bars = weekBars([week(1000, 500), week(0, 1)])
    expect(bars.map((b) => [b.label, b.otherHeight, b.spentHeight])).toEqual([
      ['Wk 1', 150, 75],
      // A sliver still shows.
      ['Wk 2', 0, 6],
    ])
  })

  it('says which days it covers', () => {
    expect(weekBars([week(0, 0)], 'en-US')[0].days).toBe('Dec 1 – Dec 7')
  })

  it('draws nothing when nothing happened', () => {
    expect(weekBars([week(0, 0)])[0]).toMatchObject({
      spentHeight: 0,
      otherHeight: 0,
    })
  })
})

describe('dayBars', () => {
  const week = { start: '2026-12-21', end: '2026-12-28' }

  it('sets each day against the same day of the week before', () => {
    const bars = dayBars(
      week,
      { '2026-12-22': 1000 },
      { '2026-12-14': 500 },
      'en-US',
    )
    expect(bars).toHaveLength(7)
    expect(bars[0]).toMatchObject({
      label: 'Mon',
      spentCents: 0,
      otherCents: 500,
      otherHeight: 75,
    })
    expect(bars[1]).toMatchObject({ label: 'Tue', spentHeight: 150 })
  })

  it('is empty until the days load', () => {
    expect(dayBars(week, null, null).every((b) => b.spentCents === 0)).toBe(
      true,
    )
  })
})

describe('reportWindow', () => {
  const at = (view: ReportView) =>
    reportWindow(view, {
      today: '2026-12-25',
      periodStartDay: 5,
      weekStartDay: 1,
      custom: { from: '2026-12-01', to: '2026-12-10' },
      locale: 'en-US',
    })

  it('gives each view its heading and days', () => {
    expect(at('period')).toEqual({
      heading: 'Spent this Period',
      days: { start: '2026-12-05', end: '2027-01-05' },
    })
    expect(at('calendar-month')).toEqual({
      heading: 'Spent in December',
      days: { start: '2026-12-01', end: '2027-01-01' },
    })
    expect(at('calendar-week')).toEqual({
      heading: 'Spent this week',
      days: { start: '2026-12-21', end: '2026-12-28' },
    })
    expect(at('custom')).toEqual({
      heading: 'Spent in this range',
      days: { start: '2026-12-01', end: '2026-12-11' },
    })
  })
})

describe('customRanges', () => {
  it('ends every range today', () => {
    expect(customRanges('2026-12-25', 'en-US')).toEqual([
      {
        label: 'Last 30 days',
        range: { from: '2026-11-26', to: '2026-12-25' },
      },
      {
        label: 'Last 7 days',
        range: { from: '2026-12-19', to: '2026-12-25' },
      },
      {
        label: 'Since the start of November',
        range: { from: '2026-11-01', to: '2026-12-25' },
      },
    ])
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
      ['a', '75%', 72, 0],
      ['uncategorized', '25%', 22, 75],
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
      donutSlices([{ categoryId: 'a', amountCents: 0 }], 100)[0].share,
    ).toBe(0)
  })
})

describe('sliceAt', () => {
  const ring = { circumference: 100, inner: 40, outer: 70 }
  const slices = [
    { key: 'first', offset: 0, share: 0.25 },
    { key: 'second', offset: 25, share: 0.75 },
  ]
  const at = (x: number, y: number) => sliceAt(slices, { x, y }, ring)?.key

  it('goes clockwise from the top', () => {
    expect(at(30, -40)).toBe('first')
    expect(at(30, 40)).toBe('second')
    expect(at(-30, -40)).toBe('second')
  })

  it('is nothing in the middle or outside the ring', () => {
    expect(at(0, 10)).toBeUndefined()
    expect(at(80, 0)).toBeUndefined()
  })
})
