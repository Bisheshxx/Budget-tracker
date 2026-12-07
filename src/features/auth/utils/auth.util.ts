// The message to show for a failed auth call. DataError messages come from
// the API's problem `detail`, which is written for users (ADR 0013).
export function errorMessage(err: unknown, fallback: string): string {
  return err instanceof Error && err.message ? err.message : fallback
}

// Drop the query string (a one-time code or emailed token) from the address
// bar and history, keeping the router's history state. Tokens in URLs leak
// through history, screenshots and Referer headers.
export function removeQueryFromUrl(): void {
  window.history.replaceState(
    window.history.state,
    '',
    window.location.pathname,
  )
}
