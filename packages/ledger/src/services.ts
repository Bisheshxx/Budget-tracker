import { CategoryService } from './categories/category-service'
import type { IDataSource } from '@budget/api/IDataSource'

// Every service the ledger hooks use, built from one data source. Each app's
// composition root (apps/<app>/src/composition.ts) calls this once and hands
// the result to <ServicesProvider>; hooks take services from useServices(),
// never from a module singleton. See docs/adr/0016.
export interface Services {
  categories: CategoryService
}

export function createServices(dataSource: IDataSource): Services {
  return {
    categories: new CategoryService(dataSource.categories),
  }
}
