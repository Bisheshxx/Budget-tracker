// One page of a cursor-paginated list. `nextCursor` is opaque: pass it back
// unchanged to get the next page, and never build or read one. Null means this
// is the last page. Used by every paged port (transactions, categories).
export interface Page<T> {
  items: T[]
  nextCursor: string | null
}
