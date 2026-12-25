import { describe, expect, it } from 'vitest'
import { reportWindows, trendCutoff } from '#/reports/report-window.util.ts'

describe('reportWindows', () => {
  const base = { today: '2026-12-25', startDay: 1, weekStartDay: 1 }

  it('sets each view against the window before it', () => {
    expect(reportWindows({ ...base, view: 'period' }).previous).toEqual({
      start: '2026-11-01',
      end: '2026-12-01',
    })
    expect(reportWindows({ ...base, view: 'calendar-week' })).toEqual({
      current: { start: '2026-12-21', end: '2026-12-28' },
      previous: { start: '2026-12-14', end: '2026-12-21' },
    })
  })

  it('needs the days of a custom view', () => {
    expect(() => reportWindows({ ...base, view: 'custom' })).toThrow()
  })
})

describe('trendCutoff', () => {
  it('is the middle of the window', () => {
    expect(trendCutoff({ start: '2026-11-01', end: '2026-12-01' })).toBe(
      '2026-11-16',
    )
    expect(trendCutoff({ start: '2026-12-14', end: '2026-12-21' })).toBe(
      '2026-12-18',
    )
  })

  it('still has a day before it in a one-day window', () => {
    expect(trendCutoff({ start: '2026-12-14', end: '2026-12-15' })).toBe(
      '2026-12-15',
    )
  })
})
