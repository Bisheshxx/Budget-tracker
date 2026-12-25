/** Up to two letters standing for a person, e.g. "AR" for "Alex Rivera". */
export function initialsOf(name: string | null | undefined): string {
  const words = (name ?? '').trim().split(/\s+/).filter(Boolean)
  // By character, not code unit, so an emoji or accent isn't cut in half.
  const letters = words.slice(0, 2).map((word) => [...word][0].toUpperCase())
  return letters.join('') || '?'
}
