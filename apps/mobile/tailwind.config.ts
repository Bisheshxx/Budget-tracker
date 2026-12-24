import type { Config } from 'tailwindcss'
// @ts-expect-error nativewind/preset's types don't declare a module
import preset from 'nativewind/preset'
import plugin from 'tailwindcss/plugin'
import animate from 'tailwindcss-animate'
import {
  nativewindBase,
  nativewindColors,
  nativewindRadius,
} from '@budget/tokens/nativewind'

// Colours come only from @budget/tokens (the Graphite palette, ADR 0017):
// `bg-background`, `text-foreground`, `bg-card`, `text-income`,
// `bg-category-blue` … mean what they mean on the web. Light and dark follow
// the system colour scheme.
export default {
  content: ['./src/**/*.{ts,tsx}'],
  presets: [preset],
  theme: {
    extend: {
      colors: nativewindColors(),
      borderRadius: nativewindRadius(),
    },
  },
  plugins: [
    animate,
    plugin(({ addBase }) => {
      addBase(nativewindBase())
    }),
  ],
} satisfies Config
