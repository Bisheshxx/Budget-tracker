//  @ts-check

import { baseConfig, noDomGlobals } from '@budget/config/eslint'

export default [
  ...baseConfig,
  {
    files: ['src/**/*.ts'],
    rules: {
      ...noDomGlobals,
      // domain is the bottom layer: it may not import any other workspace package.
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@budget/*'],
              message: '@budget/domain depends on no other workspace package.',
            },
          ],
        },
      ],
    },
  },
  { ignores: ['eslint.config.js'] },
]
