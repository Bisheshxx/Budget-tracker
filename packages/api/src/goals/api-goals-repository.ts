import { num } from '../api/api-wire'
import { unwrap, unwrapVoid } from '../api/api-error'
import type { ApiClient } from '../api/api-client'
import type { components } from '../api/schema'
import type { IGoalRepository } from './IGoalRepository'
import type {
  CurrentGoalWindow,
  Goal,
  GoalCadence,
  GoalTerms,
} from '@budget/domain/types/goal.type'
import type { Page } from '@budget/domain/types/page.type'

type GoalResponse = components['schemas']['GoalResponse']

function toGoal(row: GoalResponse): Goal {
  return {
    id: row.id,
    cadence: row.cadence,
    windowStart: row.windowStart,
    windowEnd: row.windowEnd,
    limitCents: num(row.limitCents),
    rewardName: row.rewardName,
    rewardCents: num(row.rewardCents),
    currency: row.currency,
    spentCents: num(row.spentCents),
    status: row.status,
    celebratedAt: row.celebratedAt,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  }
}

// IGoalRepository against the .NET API (endpoints.md §16, ADR 0015). No
// Household in any path: goals are the caller's own.
export class ApiGoalRepository implements IGoalRepository {
  constructor(private readonly client: ApiClient) {}

  async listCurrent(): Promise<CurrentGoalWindow[]> {
    const rows = await unwrap(this.client.GET('/v1/goals/current'))
    return rows.map((row) => ({
      cadence: row.cadence,
      windowStart: row.windowStart,
      windowEnd: row.windowEnd,
      goal: row.goal ? toGoal(row.goal) : null,
    }))
  }

  async listPage(cursor?: string): Promise<Page<Goal>> {
    const page = await unwrap(
      this.client.GET('/v1/goals', { params: { query: { cursor } } }),
    )
    return { items: page.items.map(toGoal), nextCursor: page.nextCursor }
  }

  async create(cadence: GoalCadence, terms: GoalTerms): Promise<Goal> {
    return toGoal(
      await unwrap(
        this.client.POST('/v1/goals', {
          body: { cadence, ...terms },
          ...this.client.idempotent(),
        }),
      ),
    )
  }

  async update(id: string, terms: GoalTerms): Promise<Goal> {
    return toGoal(
      await unwrap(
        this.client.PATCH('/v1/goals/{goalId}', {
          params: { path: { goalId: id } },
          body: terms,
        }),
      ),
    )
  }

  async remove(id: string): Promise<void> {
    await unwrapVoid(
      this.client.DELETE('/v1/goals/{goalId}', {
        params: { path: { goalId: id } },
      }),
    )
  }

  async listPendingCelebrations(): Promise<Goal[]> {
    const rows = await unwrap(this.client.GET('/v1/goals/pending-celebrations'))
    return rows.map(toGoal)
  }

  async markCelebrated(ids: string[]): Promise<void> {
    await unwrapVoid(
      this.client.POST('/v1/goals/celebrations', { body: { goalIds: ids } }),
    )
  }
}
