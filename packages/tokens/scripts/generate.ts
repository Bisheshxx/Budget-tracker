import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { toCss } from '../src/css.ts'

// Writes tokens.css (the web's CSS variables) from the palette.
const target = fileURLToPath(new URL('../tokens.css', import.meta.url))
writeFileSync(target, toCss())
console.log(`wrote ${target}`)
