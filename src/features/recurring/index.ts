import { recurringTransactionRepository } from '#/data/recurring'
import { RecurringService } from './recurring-service'

// Composition root for the recurring feature: the app-wide RecurringService
// singleton, wired to the active repository. Auto-posting is server-owned
// (docs/adr/0010, 0013), so the service needs no transaction repository.
// The backend behind it is chosen in src/data/index.ts (docs/adr/0011) —
// nothing here changes on a swap.
export const recurringService = new RecurringService(
  recurringTransactionRepository,
)
