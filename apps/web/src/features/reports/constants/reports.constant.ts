import type { ReportView } from '@budget/domain/types/report.type'

/** How the charts' copy names the window a report view covers. */
export const REPORT_WINDOW_PHRASE: Record<ReportView, string> = {
  period: 'this Period',
  'calendar-month': 'this month',
  'calendar-week': 'this week',
  custom: 'in this range',
}
