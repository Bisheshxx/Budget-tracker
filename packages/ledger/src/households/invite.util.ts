// Invite links to a group. The page behind a link is the web app's /join.

/** The link a person opens to join: `<origin>/join/<token>`. */
export function inviteUrl(origin: string, token: string): string {
  return `${origin}/join/${encodeURIComponent(token)}`
}

/**
 * The token in a pasted invite link, or in a bare token; null when the text
 * is neither. For joining where the link itself can't open the app.
 */
export function inviteTokenFrom(text: string): string | null {
  const trimmed = text.trim()
  const inLink = /\/join\/([^/?#\s]+)/.exec(trimmed)?.[1]
  if (inLink) {
    try {
      return decodeURIComponent(inLink)
    } catch {
      return null
    }
  }
  return /^[\w-]{16,}$/.test(trimmed) ? trimmed : null
}

/** A UTC moment as a short local date, e.g. "20 Nov". */
export function formatMomentDate(iso: string, locale?: string): string {
  return new Date(iso).toLocaleDateString(locale, {
    day: 'numeric',
    month: 'short',
  })
}
