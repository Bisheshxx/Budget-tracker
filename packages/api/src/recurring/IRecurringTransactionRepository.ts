import type {
  RecurringOccurrence,
  RecurringTransaction,
  RecurringTransactionCreate,
  RecurringTransactionUpdate,
} from '@budget/domain/types/recurring.type'
import type { Transaction } from '@budget/domain/types/transaction.type'

export interface RecentlyPostedItem {
  occurrence: RecurringOccurrence
  recurringTransaction: RecurringTransaction
  transaction: Transaction
}

export interface IRecurringTransactionRepository {
  /** Every template in the Household, active or not (the Recurring management screen). */
  listAll: (householdId: string) => Promise<RecurringTransaction[]>
  create: (input: RecurringTransactionCreate) => Promise<RecurringTransaction>
  /** Update editable fields; returns the saved row. Affects only future occurrences. */
  update: (
    id: string,
    input: RecurringTransactionUpdate,
  ) => Promise<RecurringTransaction>
  /**
   * Soft-stop a template: active=false + deactivated_at=now(). History is
   * retained (never deleted), so past occurrences still feed analytics.
   */
  deactivate: (id: string) => Promise<RecurringTransaction>
  /**
   * Hard delete, reserved for clearly-wrong templates. One atomic operation:
   * transactions it posted are kept (just unlinked), and its occurrence rows
   * go with it.
   */
  delete: (id: string) => Promise<void>
  /** True if the template has at least one confirmed occurrence — drives the delete confirm-dialog copy, not delete's actual behavior. */
  hasConfirmedHistory: (id: string) => Promise<boolean>

  /**
   * Undo an auto-posted occurrence: delete the transaction it posted and mark
   * it skipped, atomically, so it never re-posts for that date. Needs the
   * delete permission on that entry (auto-posted entries have no author, so:
   * Admin, or the "contributors can delete others' entries" toggle).
   * Idempotent. Posting itself is server-owned (ADR 0010, 0013).
   */
  undoOccurrence: (occurrenceId: string) => Promise<RecurringOccurrence>
  /**
   * Skip a date that hasn't posted yet, so it never posts. `occurrenceDate`
   * must be on the template's schedule; an already-posted one fails with
   * `conflict` (undo it instead). Idempotent.
   */
  skipUpcoming: (
    recurringTransactionId: string,
    occurrenceDate: string,
  ) => Promise<RecurringOccurrence>
  /**
   * Confirmed occurrences on/after `since`, joined with their template and the
   * transaction they created — feeds the Dashboard's "Recently posted" list.
   */
  listRecentlyConfirmed: (
    householdId: string,
    since: string,
  ) => Promise<RecentlyPostedItem[]>
}
