import { describe, expect, it } from 'vitest'
import {
  nativewindBase,
  nativewindColors,
  nativewindRadius,
  toChannels,
} from '#/nativewind.ts'
import { palette } from '#/palette.ts'

describe('nativewind theme', () => {
  it('maps every token to its CSS variable', () => {
    const colors = nativewindColors()
    expect(Object.keys(colors)).toEqual(Object.keys(palette.light))
    expect(colors.background).toBe('rgb(var(--background) / <alpha-value>)')
    expect(colors['category-blue']).toBe(
      'rgb(var(--category-blue) / <alpha-value>)',
    )
    expect(colors.surface).toBe('var(--surface)')
  })

  it('stores hex tokens as channels and leaves rgba ones whole', () => {
    expect(toChannels('#3559e0')).toBe('53 89 224')
    expect(toChannels('rgba(255, 255, 255, 0.74)')).toBe(
      'rgba(255, 255, 255, 0.74)',
    )
  })

  it('uses the same form in both modes, so a utility works in each', () => {
    for (const name of Object.keys(palette.light) as Array<
      keyof typeof palette.light
    >) {
      const hex = (v: string) => /^#[0-9a-f]{6}$/i.test(v)
      expect(hex(palette.dark[name]), name).toBe(hex(palette.light[name]))
    }
  })

  it('sets light values on :root and dark ones under the dark scheme', () => {
    const base = nativewindBase()
    expect(base[':root']['--primary']).toBe(toChannels(palette.light.primary))
    expect(
      base['@media (prefers-color-scheme: dark)'][':root']['--primary'],
    ).toBe(toChannels(palette.dark.primary))
  })

  it('derives the smaller radii from the web radius', () => {
    expect(nativewindRadius().lg).toBe('0.625rem')
  })
})
