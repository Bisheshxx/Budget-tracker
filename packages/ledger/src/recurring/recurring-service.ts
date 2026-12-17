import { parseOrThrow } from '@budget/domain/utils/validation.util'
import { recurringSchema } from './recurring.schema'
import { toCents } from '@budget/domain/lib/money'
import {
  addMonths,
  nthWeekdayOfMonth,
  parseYmd,
  todayYmd,
} from '@budget/domain/lib/period'
import type { RecurringInput } from './recurring.schema'
import type {
  MonthlyNth,
  MonthlyRule,
  RecurringOccurrence,
  RecurringTransaction,
} from '@budget/domain/types/recurring.type'
import type {
  IRecurringTransactionRepository,
  RecentlyPostedItem,
} from '@budget/api/recurring/IRecurringTransactionRepository'
import type { LedgerScope } from '@budget/domain/types/household.type'

// This month's (or, if it's already passed, next month's) date for an
// nth-weekday rule — the anchor a freshly created/edited template starts from.
// The service always derives this rather than trusting a client-supplied date,
// so firstDueDate can never drift from the rule it's supposed to represent.
function deriveNthWeekdayFirstDueDate(
  weekday: 0 | 1 | 2 | 3 | 4 | 5 | 6,
  nth: MonthlyNth,
  today: string,
): string {
  const { year, month } = parseYmd(today)
  const thisMonth = nthWeekdayOfMonth(year, month, weekday, nth)
  if (thisMonth >= today) return thisMonth
  const [nextYear, nextMonth] = addMonths(year, month, 1)
  return nthWeekdayOfMonth(nextYear, nextMonth, weekday, nth)
}

function resolveMonthlyRule(
  v: RecurringInput,
  today: string,
): { monthlyRule: MonthlyRule | null; firstDueDate: string } {
  if (v.frequency !== 'monthly') {
    return { monthlyRule: null, firstDueDate: v.firstDueDate as string }
  }
  if (v.monthlyRuleType === 'nth-weekday') {
    const weekday = v.monthlyWeekday as 0 | 1 | 2 | 3 | 4 | 5 | 6
    const nth = v.monthlyNth as MonthlyNth
    return {
      monthlyRule: { type: 'nth-weekday', weekday, nth },
      firstDueDate: deriveNthWeekdayFirstDueDate(weekday, nth, today),
    }
  }
  const firstDueDate = v.firstDueDate as string
  return {
    monthlyRule: {
      type: 'day-of-month',
      day: Number(firstDueDate.slice(8, 10)),
    },
    firstDueDate,
  }
}

// Thin service over the recurring-transaction repository. Validates via the
// shared schema (the backstop, not just the UI), converts the display-unit
// amount to integer cents, and persists. Posting Due occurrences is the
// server's job (ADR 0010 as amended by 0013); this only reads and acts. Inject
// a fake repository in tests. See ADR 0001.
export class RecurringService {
  constructor(private readonly repo: IRecurringTransactionRepository) {}

  // Every template in the Household, active or not — the management screen.
  listAll(householdId: string): Promise<RecurringTransaction[]> {
    return this.repo.listAll(householdId)
  }

  async create(
    scope: LedgerScope,
    input: RecurringInput,
    today: string = todayYmd(),
  ): Promise<RecurringTransaction> {
    const v = this.validate(input)
    const { monthlyRule, firstDueDate } = resolveMonthlyRule(v, today)
    return this.repo.create({
      householdId: scope.householdId,
      categoryId: v.categoryId,
      name: v.name,
      amountCents: toCents(v.amount),
      kind: v.kind,
      frequency: v.frequency,
      monthlyRule,
      firstDueDate,
    })
  }

  // Edit a template. Re-validates through the same schema as create. Per ADR
  // 0010, changing the default amount affects only future occurrences —
  // already-posted occurrences kept their own transaction amount, so nothing to
  // backfill here.
  async update(
    id: string,
    input: RecurringInput,
    today: string = todayYmd(),
  ): Promise<RecurringTransaction> {
    const v = this.validate(input)
    const { monthlyRule, firstDueDate } = resolveMonthlyRule(v, today)
    return this.repo.update(id, {
      categoryId: v.categoryId,
      name: v.name,
      amountCents: toCents(v.amount),
      kind: v.kind,
      frequency: v.frequency,
      monthlyRule,
      firstDueDate,
    })
  }

  // Soft-stop a template: it stops posting but its history is retained for
  // analytics (never deleted). See ADR 0010.
  deactivate(id: string): Promise<RecurringTransaction> {
    return this.repo.deactivate(id)
  }

  // Hard delete, reserved for clearly-wrong templates. The repository always
  // severs any linked transactions first, so confirmed transactions survive
  // regardless of history — see IRecurringTransactionRepository.delete.
  delete(id: string): Promise<void> {
    return this.repo.delete(id)
  }

  // Whether the template has confirmed history — for the management UI's
  // delete confirm-dialog copy only, not a gate on delete's actual behavior.
  hasConfirmedHistory(id: string): Promise<boolean> {
    return this.repo.hasConfirmedHistory(id)
  }

  // Confirmed occurrences (auto-posted transactions) on/after `since`, for the
  // Dashboard's "Recently posted" list.
  listRecentlyPosted(
    householdId: string,
    since: string,
  ): Promise<RecentlyPostedItem[]> {
    return this.repo.listRecentlyConfirmed(householdId, since)
  }

  // Skip an occurrence that hasn't posted yet (e.g. "don't post rent this
  // month") — records it skipped ahead of time so the server treats it as
  // already resolved and never posts it.
  async skipUpcoming(
    recurringTransactionId: string,
    occurrenceDate: string,
  ): Promise<void> {
    await this.repo.skipUpcoming(recurringTransactionId, occurrenceDate)
  }

  // Undo an auto-posted occurrence: the backend deletes the transaction it
  // posted and marks it skipped in one step, so it never posts again for that
  // date.
  async undo(occurrence: RecurringOccurrence): Promise<void> {
    await this.repo.undoOccurrence(occurrence.id)
  }

  private validate(input: RecurringInput) {
    return parseOrThrow(recurringSchema, input)
  }
}
