import { describe, expect, it } from 'vitest'
import { deltaPercentLabel, deltaTone } from '#/reports/report.util.ts'

const delta = (deltaCents: number, deltaPercent: number | null) => ({
  currentCents: 0,
  previousCents: 0,
  deltaCents,
  deltaPercent,
})

describe('deltaPercentLabel', () => {
  it('signs and rounds the change', () => {
    expect(deltaPercentLabel(delta(120, 0.184))).toBe('+18%')
    expect(deltaPercentLabel(delta(-120, -0.5))).toBe('-50%')
  })

  it('says "new" without a base', () => {
    expect(deltaPercentLabel(delta(500, null))).toBe('new')
  })
})

describe('deltaTone', () => {
  it('reads more spending as expense and more earning as income', () => {
    expect(deltaTone(delta(1, 1), 'spend')).toBe('expense')
    expect(deltaTone(delta(1, 1), 'earn')).toBe('income')
    expect(deltaTone(delta(-1, -1), 'spend')).toBe('income')
    expect(deltaTone(delta(-1, -1), 'earn')).toBe('expense')
  })

  it('is neutral when nothing changed', () => {
    expect(deltaTone(delta(0, 0), 'spend')).toBe('neutral')
  })
})
