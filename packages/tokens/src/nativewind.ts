import { palette, radius } from './palette.ts'
import type { ColorMode, TokenName } from './palette.ts'

// The palette as a NativeWind (Tailwind v3) theme for the mobile app. Every
// token becomes a CSS variable, light on `:root` and dark under
// `prefers-color-scheme: dark` (NativeWind follows the system scheme, and
// `colorScheme.set()` overrides it), and a colour utility that reads it, so
// `bg-background`, `text-income`, `bg-category-blue` and the rest mean what
// they mean on the web. Values come straight from palette.ts: nothing is
// generated or committed. See docs/adr/0016 and docs/adr/0017.

//
// A hex token is stored as space-separated channels (`53 89 224`) and read as
// `rgb(var(--x) / <alpha-value>)`, so opacity modifiers such as
// `bg-primary/90` work. A token whose value already carries alpha (`rgba(…)`)
// is stored and read whole; it takes no opacity modifier.

const HEX = /^#([0-9a-f]{6})$/i

/** `#3559e0` → `53 89 224`; anything else is returned unchanged. */
export function toChannels(value: string): string {
  const match = HEX.exec(value)
  if (!match) return value
  const n = parseInt(match[1], 16)
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`
}

function variables(mode: ColorMode): Record<string, string> {
  return Object.fromEntries(
    Object.entries(palette[mode]).map(([name, value]) => [
      `--${name}`,
      toChannels(value),
    ]),
  )
}

/** `{ background: 'rgb(var(--background) / <alpha-value>)', … }` for `theme.extend.colors`. */
export function nativewindColors(): Record<TokenName, string> {
  return Object.fromEntries(
    Object.entries(palette.light).map(([name, value]) => [
      name,
      HEX.test(value)
        ? `rgb(var(--${name}) / <alpha-value>)`
        : `var(--${name})`,
    ]),
  ) as Record<TokenName, string>
}

/** The variables for a Tailwind plugin's `addBase`. */
export function nativewindBase() {
  return {
    ':root': variables('light'),
    '@media (prefers-color-scheme: dark)': { ':root': variables('dark') },
  }
}

/** The web's corner radius, for `theme.extend.borderRadius`. */
export function nativewindRadius() {
  return {
    lg: radius,
    md: `calc(${radius} - 2px)`,
    sm: `calc(${radius} - 4px)`,
  }
}
