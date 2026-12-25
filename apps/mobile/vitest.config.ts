import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

// Unit tests for the app's plain-TS modules (platform adapters and the
// like), run under Node with fakes for the native modules. Screens aren't
// tested here; the logic under them is tested in the packages.
export default defineConfig({
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: { include: ['tests/**/*.test.ts'] },
})
