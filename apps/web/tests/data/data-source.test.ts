import { describe, expect, it } from 'vitest'

const { dataSource } = await import('#/data/index.ts')

describe('#/data/<feature> swap points', () => {
  it('each hands out the repository from the single active data source', async () => {
    const { authRepository } = await import('#/data/auth/index.ts')
    const { categoryRepository } = await import('#/data/categories/index.ts')
    const { householdRepository } = await import('#/data/households/index.ts')
    const { profileRepository } = await import('#/data/profile/index.ts')
    const { recurringTransactionRepository } =
      await import('#/data/recurring/index.ts')
    const { reportRepository } = await import('#/data/reports/index.ts')
    const { transactionRepository } =
      await import('#/data/transactions/index.ts')

    expect(authRepository).toBe(dataSource.auth)
    expect(categoryRepository).toBe(dataSource.categories)
    expect(householdRepository).toBe(dataSource.households)
    expect(profileRepository).toBe(dataSource.profile)
    expect(recurringTransactionRepository).toBe(dataSource.recurring)
    expect(reportRepository).toBe(dataSource.reports)
    expect(transactionRepository).toBe(dataSource.transactions)
  })
})
