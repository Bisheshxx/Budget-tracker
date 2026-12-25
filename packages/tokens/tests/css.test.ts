import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { toCss } from '#/css.ts'
import { palette } from '#/palette.ts'

describe('tokens.css', () => {
  it('is up to date with the palette (run `pnpm --filter @budget/tokens generate`)', () => {
    const committed = readFileSync(
      new URL('../tokens.css', import.meta.url),
      'utf8',
    )
    expect(committed).toBe(toCss())
  })

  it('defines every token in both modes, in the same order', () => {
    expect(Object.keys(palette.dark)).toEqual(Object.keys(palette.light))
  })

  it('holds resolved values, never var() references', () => {
    for (const value of [
      ...Object.values(palette.light),
      ...Object.values(palette.dark),
    ]) {
      expect(value).not.toMatch(/var\(/)
      // React Native can't parse oklch(); every value must be hex or rgba.
      expect(value).not.toMatch(/oklch\(/)
    }
  })
})
