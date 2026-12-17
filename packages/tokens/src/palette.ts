// The paper + teal palette (docs/adr/0005): the single source of truth for
// every app's colours. Each mode maps a token name (the web CSS variable
// without its `--`) to a resolved colour, never a `var(...)` reference, so a
// platform without CSS variables (React Native) can read it directly. The
// chart and sidebar tokens are still `oklch(...)`, which React Native does not
// parse: convert them when the mobile app first needs them. The web stylesheet
// (tokens.css) is generated from this file: run `pnpm --filter @budget/tokens
// generate` after editing it. See docs/adr/0016.

// The values other tokens are built from: change the accent here and every
// token that follows it changes too.
const lightBase = {
  paperBg: '#f7f7f5',
  paperSurface: '#ffffff',
  paperBorder: '#d3d1c7',
  paperText: '#2c2c2a',
  paperMuted: '#888780',
  paperAccent: '#0f6e56', // teal: CTAs, links, progress
  expense: '#791f1f',
} as const

const light = {
  'paper-bg': lightBase.paperBg,
  'paper-surface': lightBase.paperSurface,
  'paper-border': lightBase.paperBorder,
  'paper-text': lightBase.paperText,
  'paper-muted': lightBase.paperMuted,
  'paper-accent': lightBase.paperAccent,

  // Older names the Header, Footer and card styles in the web CSS use.
  'sea-ink': lightBase.paperText,
  'sea-ink-soft': '#56554f',
  lagoon: lightBase.paperAccent,
  'lagoon-deep': lightBase.paperAccent,
  palm: lightBase.paperAccent,
  sand: '#efeee9',
  foam: lightBase.paperSurface,
  surface: 'rgba(255, 255, 255, 0.74)',
  'surface-strong': 'rgba(255, 255, 255, 0.92)',
  line: lightBase.paperBorder,
  'inset-glint': 'rgba(255, 255, 255, 0.82)',
  kicker: lightBase.paperAccent,
  'bg-base': lightBase.paperBg,
  'header-bg': 'rgba(247, 247, 245, 0.84)',
  'chip-bg': 'rgba(255, 255, 255, 0.8)',
  'chip-line': lightBase.paperBorder,
  'link-bg-hover': 'rgba(255, 255, 255, 0.9)',
  'hero-a': 'rgba(15, 110, 86, 0.12)',
  'hero-b': 'rgba(15, 110, 86, 0.07)',

  // Money semantics
  income: '#27500a',
  'income-bg': '#eaf3de',
  expense: lightBase.expense,
  'expense-bg': '#fcebeb',

  // shadcn semantic tokens
  background: lightBase.paperBg,
  foreground: lightBase.paperText,
  card: lightBase.paperSurface,
  'card-foreground': lightBase.paperText,
  popover: lightBase.paperSurface,
  'popover-foreground': lightBase.paperText,
  primary: lightBase.paperAccent,
  'primary-foreground': '#ffffff',
  secondary: '#edebe5',
  'secondary-foreground': lightBase.paperText,
  muted: '#edebe5',
  'muted-foreground': lightBase.paperMuted,
  accent: '#edebe5',
  'accent-foreground': lightBase.paperText,
  destructive: lightBase.expense,
  'destructive-foreground': '#ffffff',
  border: lightBase.paperBorder,
  input: lightBase.paperBorder,
  ring: lightBase.paperAccent,
  'chart-1': 'oklch(0.646 0.222 41.116)',
  'chart-2': 'oklch(0.6 0.118 184.704)',
  'chart-3': 'oklch(0.398 0.07 227.392)',
  'chart-4': 'oklch(0.828 0.189 84.429)',
  'chart-5': 'oklch(0.769 0.188 70.08)',
  sidebar: 'oklch(0.985 0 0)',
  'sidebar-foreground': 'oklch(0.141 0.005 285.823)',
  'sidebar-primary': 'oklch(0.21 0.006 285.885)',
  'sidebar-primary-foreground': 'oklch(0.985 0 0)',
  'sidebar-accent': 'oklch(0.967 0.001 286.375)',
  'sidebar-accent-foreground': 'oklch(0.21 0.006 285.885)',
  'sidebar-border': 'oklch(0.92 0.004 286.32)',
  'sidebar-ring': 'oklch(0.871 0.006 286.286)',
}

const darkBase = {
  paperBg: '#111110',
  paperSurface: '#1c1c1a',
  paperBorder: '#2c2c2a',
  paperText: '#e8e6df',
  paperMuted: '#888780',
  paperAccent: '#1d9e75', // teal: CTAs, links, progress
  expense: '#f09595',
} as const

const dark: Record<TokenName, string> = {
  'paper-bg': darkBase.paperBg,
  'paper-surface': darkBase.paperSurface,
  'paper-border': darkBase.paperBorder,
  'paper-text': darkBase.paperText,
  'paper-muted': darkBase.paperMuted,
  'paper-accent': darkBase.paperAccent,

  // Older names the Header, Footer and card styles in the web CSS use.
  'sea-ink': darkBase.paperText,
  'sea-ink-soft': '#a8a69e',
  lagoon: darkBase.paperAccent,
  'lagoon-deep': darkBase.paperAccent,
  palm: darkBase.paperAccent,
  sand: '#0f0f0e',
  foam: darkBase.paperSurface,
  surface: 'rgba(28, 28, 26, 0.8)',
  'surface-strong': 'rgba(28, 28, 26, 0.92)',
  line: darkBase.paperBorder,
  'inset-glint': 'rgba(255, 255, 255, 0.06)',
  kicker: darkBase.paperAccent,
  'bg-base': darkBase.paperBg,
  'header-bg': 'rgba(17, 17, 16, 0.84)',
  'chip-bg': 'rgba(28, 28, 26, 0.9)',
  'chip-line': darkBase.paperBorder,
  'link-bg-hover': 'rgba(44, 44, 42, 0.8)',
  'hero-a': 'rgba(29, 158, 117, 0.16)',
  'hero-b': 'rgba(29, 158, 117, 0.08)',

  // Money semantics
  income: '#5dcaa5',
  'income-bg': '#1d3d30',
  expense: darkBase.expense,
  'expense-bg': '#3d1e1e',

  // shadcn semantic tokens
  background: darkBase.paperBg,
  foreground: darkBase.paperText,
  card: darkBase.paperSurface,
  'card-foreground': darkBase.paperText,
  popover: darkBase.paperSurface,
  'popover-foreground': darkBase.paperText,
  primary: darkBase.paperAccent,
  'primary-foreground': darkBase.paperBg,
  secondary: darkBase.paperBorder,
  'secondary-foreground': darkBase.paperText,
  muted: darkBase.paperBorder,
  'muted-foreground': darkBase.paperMuted,
  accent: darkBase.paperBorder,
  'accent-foreground': darkBase.paperText,
  destructive: darkBase.expense,
  'destructive-foreground': darkBase.paperBg,
  border: darkBase.paperBorder,
  input: darkBase.paperBorder,
  ring: darkBase.paperAccent,
  'chart-1': 'oklch(0.488 0.243 264.376)',
  'chart-2': 'oklch(0.696 0.17 162.48)',
  'chart-3': 'oklch(0.769 0.188 70.08)',
  'chart-4': 'oklch(0.627 0.265 303.9)',
  'chart-5': 'oklch(0.645 0.246 16.439)',
  sidebar: 'oklch(0.21 0.006 285.885)',
  'sidebar-foreground': 'oklch(0.985 0 0)',
  'sidebar-primary': 'oklch(0.488 0.243 264.376)',
  'sidebar-primary-foreground': 'oklch(0.985 0 0)',
  'sidebar-accent': 'oklch(0.274 0.006 286.033)',
  'sidebar-accent-foreground': 'oklch(0.985 0 0)',
  'sidebar-border': 'oklch(0.274 0.006 286.033)',
  'sidebar-ring': 'oklch(0.442 0.017 285.786)',
}

/** Every token name; light and dark define the same set. */
export type TokenName = keyof typeof light

export type ColorMode = 'light' | 'dark'

export const palette: Record<ColorMode, Record<TokenName, string>> = {
  light,
  dark,
}

/** The base corner radius; the web derives sm/md/lg/xl from it. */
export const radius = '0.625rem'
