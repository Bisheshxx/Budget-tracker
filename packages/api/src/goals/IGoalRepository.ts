import type {
  CurrentGoalWindow,
  Goal,
  GoalCadence,
  GoalTerms,
} from '@budget/domain/types/goal.type'
import type { Page } from '@budget/domain/types/page.type'

// The Goals persistence port. Goals are the signed-in user's own (the backend
// takes who from the token) and never name a Household: they always measure
// the Personal household. The server picks every window. See docs/adr/0015.
export interface IGoalRepository {
  /** Always three rows (monthly, half-yearly, yearly), each with or without a goal. */
  listCurrent: () => Promise<CurrentGoalWindow[]>
  /** Every goal, newest window first. `cursor` is opaque. */
  listPage: (cursor?: string) => Promise<Page<Goal>>
  /** A goal for the current window of `cadence`. */
  create: (cadence: GoalCadence, terms: GoalTerms) => Promise<Goal>
  /** Replace the terms. The cadence and window never change. */
  update: (id: string, terms: GoalTerms) => Promise<Goal>
  remove: (id: string) => Promise<void>
  /** Met goals whose window has ended and whose dialog hasn't been dismissed. */
  listPendingCelebrations: () => Promise<Goal[]>
  /** Stamp the dialog as seen, on every device. 1–20 ids; repeats are harmless. */
  markCelebrated: (ids: string[]) => Promise<void>
}
