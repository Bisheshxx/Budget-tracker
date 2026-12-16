import { describe, expect, it } from 'vitest'

const { dataSource } = await import('#/data/index.ts')

describe('#/data/<feature> swap points', () => {
  it('each hands out the repository from the single active data source', async () => {
    const { recurringTransactionRepository } =
      await import('#/data/recurring/index.ts')
    const { reportRepository } = await import('#/data/reports/index.ts')
    const { transactionRepository } =
      await import('#/data/transactions/index.ts')

    expect(recurringTransactionRepository).toBe(dataSource.recurring)
    expect(reportRepository).toBe(dataSource.reports)
    expect(transactionRepository).toBe(dataSource.transactions)
  })
})
