import type { PeriodRange } from '@budget/domain/lib/period'
import type { IReportRepository } from '@budget/api/reports/IReportRepository'
import type { PeriodReport, ReportView } from '@budget/domain/types/report.type'
import { reportWindows } from './report-window.util'

// Thin service over the report repository. Its only job is to turn the user's
// "today + Period start day" into the two Period ranges the comparison needs
// (current vs. previous, via the pure helpers in @budget/domain/lib/period) and hand them
// to the repository. All aggregation lives below (in the repo / pure comparison
// module) so it can move to the future backend without touching this layer.
// Inject a fake IReportRepository in tests. See ADR 0001.
export class ReportService {
  constructor(private readonly repo: IReportRepository) {}

  getPeriodReport(
    householdId: string,
    today: string,
    startDay: number,
  ): Promise<PeriodReport> {
    return this.getReport(householdId, today, 'period', startDay)
  }

  getReport(
    householdId: string,
    today: string,
    view: ReportView,
    startDay: number,
    weekStartDay?: number,
    customRange?: PeriodRange,
  ): Promise<PeriodReport> {
    const { current, previous } = reportWindows({
      view,
      today,
      startDay,
      weekStartDay,
      customRange,
    })
    return this.repo.getPeriodReport(householdId, current, previous)
  }
}
