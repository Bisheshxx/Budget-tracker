//  @ts-check

import { baseConfig, noRawColors } from '@budget/config/eslint'

export default [
  ...baseConfig,
  {
    // Colours come only from @budget/tokens through the NativeWind theme
    // (or src/lib/theme.ts where a value is needed). See docs/adr/0017.
    files: ['src/**/*.{ts,tsx}'],
    rules: noRawColors,
  },
  {
    ignores: [
      'eslint.config.mjs',
      'babel.config.js',
      'metro.config.js',
      'tailwind.config.ts',
      'src/expo-types.d.ts',
      'nativewind-env.d.ts',
    ],
  },
]
