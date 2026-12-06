import { createApiDataSource } from './api-data-source'
import type { IDataSource } from './IDataSource'

// THE swap point for the whole backend. Every `#/data/<feature>` module hands
// out a repository from this one object, and nothing outside src/data names a
// concrete implementation. The app runs on the first-party .NET API
// (ADR 0013); `createSupabaseDataSource()` remains until Supabase is removed.
// See docs/adr/0001 and docs/adr/0011.
export const dataSource: IDataSource = createApiDataSource()
