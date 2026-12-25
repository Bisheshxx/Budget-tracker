import { palette, radius } from './palette.ts'
import type { ColorMode } from './palette.ts'

const SELECTORS: Record<ColorMode, string> = { light: ':root', dark: '.dark' }

function block(mode: ColorMode): string {
  const lines = Object.entries(palette[mode]).map(
    ([name, value]) => `  --${name}: ${value};`,
  )
  if (mode === 'light') lines.push(`  --radius: ${radius};`)
  return `${SELECTORS[mode]} {\n${lines.join('\n')}\n}\n`
}

/**
 * The palette as the web's CSS variables: light on `:root`, dark on `.dark`
 * (the class the theme script puts on <html>). This is what tokens.css holds.
 */
export function toCss(): string {
  return [
    '/* Generated from packages/tokens/src/palette.ts by `pnpm --filter',
    '   @budget/tokens generate`. Do not edit by hand. */',
    '',
    block('light'),
    block('dark'),
  ].join('\n')
}
