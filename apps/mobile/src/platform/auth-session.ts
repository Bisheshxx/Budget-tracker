// Google sign-in leaves the app through Platform.openUrl, which returns
// nothing; on the phone the page opens in an auth session that resolves with
// the URL it was sent back to. This bridge hands that URL to whoever is
// waiting for it (useGoogleSignIn): call `nextResult()` before starting the
// sign-in, then await it. `null` means the user closed the page.

export function createAuthSessionBridge(
  open: (url: string) => Promise<string | null>,
) {
  let waiting: ((url: string | null) => void) | null = null

  return {
    /** Platform.openUrl: open `url` and pass on where it came back to. */
    openUrl: (url: string) => {
      const settle = (result: string | null) => {
        const resolve = waiting
        waiting = null
        resolve?.(result)
      }
      open(url).then(settle, () => settle(null))
    },
    /** The next auth session's result. A newer call replaces an older one. */
    nextResult: (): Promise<string | null> =>
      new Promise((resolve) => {
        waiting?.(null)
        waiting = resolve
      }),
  }
}
