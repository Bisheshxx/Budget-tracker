export type Appearance = 'system' | 'light' | 'dark'

export const APPEARANCE_KEY = 'budget:appearance'

/** A stored choice; anything unknown follows the phone. */
export function parseAppearance(value: string | null): Appearance {
  return value === 'light' || value === 'dark' ? value : 'system'
}
