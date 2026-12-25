import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    // Raises Testing Library's async timeout; see tests/setup.ts.
    setupFiles: ['./tests/setup.ts'],
  },
})
