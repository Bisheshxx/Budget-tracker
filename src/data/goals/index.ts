import { dataSource } from '#/data'

// The goal repository the app uses, taken from the active data source. The
// backend is chosen once, in src/data/index.ts. See docs/adr/0011.
export const goalRepository = dataSource.goals
