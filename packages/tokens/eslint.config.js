//  @ts-check

import { baseConfig, noDomGlobals } from '@budget/config/eslint'

export default [
  ...baseConfig,
  {
    files: ['src/**/*.ts'],
    rules: {
      ...noDomGlobals,
      // tokens is a leaf: it imports no other workspace package.
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@budget/*'],
              message: '@budget/tokens imports no other workspace package.',
            },
          ],
        },
      ],
    },
  },
  { ignores: ['eslint.config.js'] },
]
