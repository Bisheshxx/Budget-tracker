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

// Design-system guard for the apps: components take colour from the semantic
// theme tokens (@budget/tokens), never raw colour literals. `var(--…)` is
// allowed since it points at a token. See docs/adr/0005 and docs/adr/0017.
const RAW_HEX = '#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\\b'
const RAW_RGB = '\\brgba?\\('
const HEX_MESSAGE =
  'Use a semantic theme token (see CLAUDE.md › Design system), not a raw hex color.'
const RGB_MESSAGE =
  'Use a semantic theme token (see CLAUDE.md › Design system), not a raw rgb()/rgba() color.'

export const noRawColors = {
  'no-restricted-syntax': [
    'error',
    { selector: `Literal[value=/${RAW_HEX}/]`, message: HEX_MESSAGE },
    { selector: `Literal[value=/${RAW_RGB}/]`, message: RGB_MESSAGE },
    {
      selector: `TemplateElement[value.raw=/${RAW_HEX}/]`,
      message: HEX_MESSAGE,
    },
    {
      selector: `TemplateElement[value.raw=/${RAW_RGB}/]`,
      message: RGB_MESSAGE,
    },
  ],
}
