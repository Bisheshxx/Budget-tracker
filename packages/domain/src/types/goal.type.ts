// Domain types for Goals: a spending limit for one Goal Window with a Reward to
// buy if the user stays under it (CONTEXT.md, docs/adr/0015). Goals belong to
// the user, not a Household, and always measure the Personal household. The
// persistence port is @budget/api/goals/IGoalRepository (ADR 0004).

export type GoalCadence = 'monthly' | 'half-yearly' | 'yearly'
export type GoalStatus = 'active' | 'met' | 'missed'

export interface Goal {
  id: string
  cadence: GoalCadence
  /** 'YYYY-MM-DD', inclusive. */
  windowStart: string
  /** 'YYYY-MM-DD', exclusive: the next window's start. */
  windowEnd: string
  limitCents: number
  rewardName: string
  rewardCents: number
  /** The Personal household's currency, at read time. */
  currency: string
  /** Live: expenses in the Personal household inside the window. */
  spentCents: number
  /** Active until `windowEnd`, then met or missed, recomputed on every read. */
  status: GoalStatus
  /** When the congratulation dialog was dismissed, on any device. */
  celebratedAt: string | null
  createdAt: string
  updatedAt: string
}

/** One of the three current windows (monthly, half-yearly, yearly). */
export interface CurrentGoalWindow {
  cadence: GoalCadence
  windowStart: string
  windowEnd: string
  goal: Goal | null
}

/** What a user sets and can change at any time. Money in cents. */
export interface GoalTerms {
  limitCents: number
  rewardName: string
  rewardCents: number
}
