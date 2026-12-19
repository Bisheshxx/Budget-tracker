import { configDefaults, defineConfig } from 'vitest/config'
import { devtools } from '@tanstack/devtools-vite'

import { tanstackStart } from '@tanstack/react-start/plugin/vite'

import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const config = defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [devtools(), tailwindcss(), tanstackStart(), viteReact()],
  test: {
    // macOS scatters `._*` AppleDouble files on this exFAT volume; keep them
    // out of test discovery.
    exclude: [...configDefaults.exclude, '**/._*'],
    // The jsdom form tests (calendar pickers, multi-field forms) take 2-7 s
    // when turbo runs several suites at once; the 5 s default made them flaky.
    testTimeout: 15_000,
    setupFiles: ['./tests/setup.ts'],
  },
})

export default config
