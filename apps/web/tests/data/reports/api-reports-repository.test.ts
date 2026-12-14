import { beforeEach, describe, expect, it } from 'vitest'
import { createTestApi } from '../../helpers/api.ts'
import { ApiReportRepository } from '#/data/reports/api-reports-repository.ts'

const delta = (current: number, previous: number) => ({
  currentCents: current,
  previousCents: previous,
  deltaCents: current - previous,
  deltaPercent: previous === 0 ? null : ((current - previous) / previous) * 100,
})

let api: ReturnType<typeof createTestApi>
let repo: ApiReportRepository

beforeEach(() => {
  api = createTestApi()
  api.signIn()
  repo = new ApiReportRepository(api.client)
})

describe('ApiReportRepository', () => {
  it('asks for the two half-open ranges and narrows every amount', async () => {
    api.net.reply(200, {
      comparison: {
        income: delta(500000, 400000),
        expenses: { ...delta(1500, 0), currentCents: '1500' },
        net: delta(498500, 400000),
        byCategory: [{ categoryId: 'cat-1', ...delta(1500, 1000) }],
      },
      weeks: [
        {
          weekStart: '2026-12-01',
          weekEnd: '2026-12-08',
          incomeCents: '500000',
          expensesCents: 1500,
        },
      ],
      currentByCategory: [{ categoryId: null, amountCents: '1500' }],
    })

    const report = await repo.getPeriodReport(
      'house-1',
      { start: '2026-12-01', end: '2027-01-01' },
      { start: '2026-11-01', end: '2026-12-01' },
    )

    expect(api.net.last.path).toBe('/v1/households/house-1/reports/period')
    expect(api.net.last.query).toEqual({
      currentStart: '2026-12-01',
      currentEnd: '2027-01-01',
      previousStart: '2026-11-01',
      previousEnd: '2026-12-01',
    })
    expect(report.comparison.expenses).toEqual({
      currentCents: 1500,
      previousCents: 0,
      deltaCents: 1500,
      deltaPercent: null,
    })
    expect(report.comparison.income.deltaPercent).toBe(25)
    expect(report.comparison.byCategory[0]).toMatchObject({
      categoryId: 'cat-1',
      deltaPercent: 50,
    })
    expect(report.weeks[0].incomeCents).toBe(500000)
    expect(report.currentByCategory).toEqual([
      { categoryId: null, amountCents: 1500 },
    ])
  })
})
