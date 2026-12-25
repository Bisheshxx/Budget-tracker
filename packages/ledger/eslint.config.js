//  @ts-check

import { baseConfig, noDomGlobals } from '@budget/config/eslint'

export default [
  ...baseConfig,
  {
    files: ['src/**/*.ts'],
    rules: {
      ...noDomGlobals,
      // ledger sits on api and domain: never on an app.
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@budget/*', '!@budget/domain', '!@budget/api'],
              message:
                '@budget/ledger may import only @budget/domain and @budget/api.',
            },
          ],
        },
      ],
    },
  },
  { ignores: ['eslint.config.js'] },
]
