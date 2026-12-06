import { num, numOrNull } from '../api/api-wire'
import { unwrap } from '../api/api-error'
import type { ApiClient } from '../api/api-client'
import type { components } from '../api/schema'
import type { IReportRepository } from './IReportRepository'
import type { PeriodRange } from '#/shared/lib/period'
import type { Delta, PeriodReport } from '#/features/reports/types'

type DeltaResponse = components['schemas']['Delta']

function toDelta(delta: DeltaResponse): Delta {
  return {
    currentCents: num(delta.currentCents),
    previousCents: num(delta.previousCents),
    deltaCents: num(delta.deltaCents),
    deltaPercent: numOrNull(delta.deltaPercent),
  }
}

// IReportRepository against the .NET API (ADR 0013). The API computes the
// report server-side with the same rules as report-compute.util.
export class ApiReportRepository implements IReportRepository {
  constructor(private readonly client: ApiClient) {}

  async getPeriodReport(
    householdId: string,
    current: PeriodRange,
    previous: PeriodRange,
  ): Promise<PeriodReport> {
    const report = await unwrap(
      this.client.GET('/v1/households/{householdId}/reports/period', {
        params: {
          path: { householdId },
          query: {
            currentStart: current.start,
            currentEnd: current.end,
            previousStart: previous.start,
            previousEnd: previous.end,
          },
        },
      }),
    )
    const { comparison } = report
    return {
      comparison: {
        income: toDelta(comparison.income),
        expenses: toDelta(comparison.expenses),
        net: toDelta(comparison.net),
        byCategory: comparison.byCategory.map((row) => ({
          categoryId: row.categoryId,
          ...toDelta(row),
        })),
      },
      weeks: report.weeks.map((week) => ({
        weekStart: week.weekStart,
        weekEnd: week.weekEnd,
        incomeCents: num(week.incomeCents),
        expensesCents: num(week.expensesCents),
      })),
      currentByCategory: report.currentByCategory.map((row) => ({
        categoryId: row.categoryId,
        amountCents: num(row.amountCents),
      })),
    }
  }
}
