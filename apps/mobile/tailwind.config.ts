import type { Config } from 'tailwindcss'
// @ts-expect-error nativewind/preset's types don't declare a module
import preset from 'nativewind/preset'
import plugin from 'tailwindcss/plugin'
import { nativewindBase, nativewindColors } from '@budget/tokens/nativewind'

// Colours come only from @budget/tokens (the Graphite palette, ADR 0017):
// `bg-background`, `text-foreground`, `bg-card`, `text-income`,
// `bg-category-blue` … mean what they mean on the web. Light and dark follow
// the system colour scheme.
export default {
  content: ['./src/**/*.{ts,tsx}'],
  presets: [preset],
  // Each weight of Manrope is a font of its own on a phone, so `font-bold` and
  // the rest pick a family (below) instead of a fontWeight.
  corePlugins: { fontWeight: false },
  theme: {
    fontFamily: {
      normal: ['Manrope_400Regular'],
      semibold: ['Manrope_600SemiBold'],
      bold: ['Manrope_700Bold'],
      extrabold: ['Manrope_800ExtraBold'],
    },
    extend: {
      colors: nativewindColors(),
    },
  },
  plugins: [
    plugin(({ addBase }) => {
      addBase(nativewindBase())
    }),
  ],
} satisfies Config
