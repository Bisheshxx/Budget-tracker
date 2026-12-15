import { parseOrThrow } from '@budget/domain/utils/validation.util'
import { toCents } from '@budget/domain/lib/money'
import { goalTermsSchema } from '#/features/goals/schema'
import { GOAL_CELEBRATION_BATCH } from '#/features/goals/constants/goals.constant'
import type { GoalTermsInput } from '#/features/goals/schema'
import type {
  CurrentGoalWindow,
  Goal,
  GoalCadence,
  GoalTerms,
} from '@budget/domain/types/goal.type'
import type { Page } from '@budget/domain/types/page.type'
import type { IGoalRepository } from '@budget/api/goals/IGoalRepository'

function toTerms(input: GoalTermsInput): GoalTerms {
  const v = parseOrThrow(goalTermsSchema, input)
  return {
    limitCents: toCents(v.limit),
    rewardName: v.rewardName,
    rewardCents: toCents(v.rewardAmount),
  }
}

// Thin service over the goal repository: validation and cents conversion for
// the terms, and batching for the "celebrated" stamp. Inject a fake
// IGoalRepository in tests. See docs/adr/0015.
export class GoalService {
  constructor(private readonly repo: IGoalRepository) {}

  listCurrent(): Promise<CurrentGoalWindow[]> {
    return this.repo.listCurrent()
  }

  listPage(cursor?: string): Promise<Page<Goal>> {
    return this.repo.listPage(cursor)
  }

  // Async so invalid terms reject like a failed call, rather than throw.
  async create(cadence: GoalCadence, input: GoalTermsInput): Promise<Goal> {
    return this.repo.create(cadence, toTerms(input))
  }

  async update(id: string, input: GoalTermsInput): Promise<Goal> {
    return this.repo.update(id, toTerms(input))
  }

  remove(id: string): Promise<void> {
    return this.repo.remove(id)
  }

  listPendingCelebrations(): Promise<Goal[]> {
    return this.repo.listPendingCelebrations()
  }

  // The API takes 1–20 ids a call. There are normally no more than three (the
  // monthly, half-yearly and yearly windows ending together).
  async markCelebrated(ids: readonly string[]): Promise<void> {
    for (let i = 0; i < ids.length; i += GOAL_CELEBRATION_BATCH) {
      await this.repo.markCelebrated(ids.slice(i, i + GOAL_CELEBRATION_BATCH))
    }
  }
}
