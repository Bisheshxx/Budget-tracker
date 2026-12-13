import { goalRepository } from '#/data/goals'
import { GoalService } from '#/features/goals/services/goal-service'

// Composition root for the goals feature: the app-wide GoalService singleton,
// wired to the active repository. The backend behind it is chosen in
// src/data/index.ts (docs/adr/0011); nothing here changes on a swap.
export const goalService = new GoalService(goalRepository)
