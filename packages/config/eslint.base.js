//  @ts-check

import { tanstackConfig } from '@tanstack/eslint-config'

// The ESLint base every workspace package and app starts from. Each one adds
// its own rules (boundaries, design-system guards) on top. See docs/adr/0016.
export const baseConfig = [
  ...tanstackConfig,
  {
    rules: {
      'import/no-cycle': 'off',
      'import/order': 'off',
      'sort-imports': 'off',
      '@typescript-eslint/array-type': 'off',
      '@typescript-eslint/require-await': 'off',
      'pnpm/json-enforce-catalog': 'off',
    },
  },
]

// Packages below the UI run on web, server (SSR) and React Native alike, so
// they must not touch browser globals. Platform-specific behaviour goes
// through the injected Platform (see docs/adr/0016).
export const noDomGlobals = {
  'no-restricted-globals': [
    'error',
    ...[
      'window',
      'document',
      'localStorage',
      'sessionStorage',
      'navigator',
      'location',
    ].map((name) => ({
      name,
      message:
        'Packages run on web and React Native: go through the injected Platform instead.',
    })),
  ],
}
