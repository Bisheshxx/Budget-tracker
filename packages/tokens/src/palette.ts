// The Graphite palette (docs/adr/0005, as amended by docs/adr/0017): the single
// source of truth for every app's colours. Neutral greys, a near-black ink and
// one blue accent for links, progress, selection, focus and charts. Each mode
// maps a token name (the web CSS variable without its `--`) to a resolved
// colour, never a `var(...)` or `oklch(...)` value, so React Native can read it
// directly. The web stylesheet (tokens.css) is generated from this file: run
// `pnpm --filter @budget/tokens generate` after editing it. See docs/adr/0016.
//
// The `paper-*` names are historical (the palette used to be "paper + teal");
// they keep their meaning: page background, surface, border, text, muted
// text and accent.
//
// Buttons: `primary` is the blue accent, used by the web's buttons and links.
// The mobile app's main buttons are Graphite's near-black ones, drawn with
// `ink` / `ink-foreground`.

// The values other tokens are built from: change the accent here and every
// token that follows it changes too.
const lightBase = {
  paperBg: '#f3f3f5',
  paperSurface: '#ffffff',
  paperSubtle: '#f1f1f4',
  paperBorder: '#e3e3e8',
  paperText: '#111114',
  paperMuted: '#5f5f68',
  paperAccent: '#3559e0', // blue: links, progress, selection, charts
  expense: '#b42318',
} as const

// Category colours (docs/adr/0017). A category stores one of the swatch hex
// values in CATEGORY_COLORS (@budget/domain/constants/categories.constant);
// that value is its identity, not what is drawn. Each swatch maps to one of
// these named tokens (categoryColorToken in @budget/domain), which give the
// Graphite colour for the mode.
const lightCategories = {
  gray: '#64748b',
  blue: '#3559e0',
  green: '#16a34a',
  amber: '#d97706',
  pink: '#db2777',
  lavender: '#8b5cf6',
  teal: '#0d9488',
  red: '#dc2626',
  gold: '#ca8a04',
  indigo: '#4f46e5',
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
  'sea-ink-soft': '#3f3f46',
  lagoon: lightBase.paperAccent,
  'lagoon-deep': lightBase.paperAccent,
  palm: lightBase.paperAccent,
  sand: '#ececf1',
  foam: lightBase.paperSurface,
  surface: 'rgba(255, 255, 255, 0.74)',
  'surface-strong': 'rgba(255, 255, 255, 0.92)',
  line: lightBase.paperBorder,
  'inset-glint': 'rgba(255, 255, 255, 0.82)',
  kicker: lightBase.paperAccent,
  'bg-base': lightBase.paperBg,
  'header-bg': 'rgba(243, 243, 245, 0.84)',
  'chip-bg': 'rgba(255, 255, 255, 0.8)',
  'chip-line': lightBase.paperBorder,
  'link-bg-hover': 'rgba(255, 255, 255, 0.9)',
  'hero-a': 'rgba(53, 89, 224, 0.12)',
  'hero-b': 'rgba(53, 89, 224, 0.07)',

  // Money semantics
  income: '#17784c',
  'income-bg': '#e4f4ea',
  expense: lightBase.expense,
  'expense-bg': '#fdeceb',

  // shadcn semantic tokens
  background: lightBase.paperBg,
  foreground: lightBase.paperText,
  card: lightBase.paperSurface,
  'card-foreground': lightBase.paperText,
  popover: lightBase.paperSurface,
  'popover-foreground': lightBase.paperText,
  primary: lightBase.paperAccent,
  'primary-foreground': '#ffffff',
  secondary: lightBase.paperSubtle,
  'secondary-foreground': lightBase.paperText,
  muted: lightBase.paperSubtle,
  'muted-foreground': lightBase.paperMuted,
  accent: lightBase.paperSubtle,
  'accent-foreground': lightBase.paperText,
  destructive: lightBase.expense,
  'destructive-foreground': '#ffffff',
  border: lightBase.paperBorder,
  input: lightBase.paperBorder,
  ring: lightBase.paperAccent,

  // Progress bars and chart tracks.
  track: '#ececf1',

  // The mobile app's near-black buttons, chips and tab, and what sits on them.
  ink: '#141416',
  'ink-foreground': '#ffffff',

  // Segmented controls: the groove, and the option that is on.
  segment: '#e8e8ed',
  'segment-active': '#ffffff',

  // The mobile app's cards shade gently from top to bottom.
  'card-from': '#ffffff',
  'card-to': '#f8f8fb',

  // What dims the screen behind a sheet.
  scrim: 'rgba(17, 17, 20, 0.35)',

  // Shadows: a card's two layers (close and spread), the segment that is on,
  // and a floating bar.
  'card-shadow-near': 'rgba(17, 17, 20, 0.04)',
  'card-shadow-far': 'rgba(17, 17, 20, 0.06)',
  'segment-shadow': 'rgba(17, 17, 20, 0.1)',
  'floating-shadow': 'rgba(17, 17, 20, 0.1)',

  // Charts: 1 = spent, 2 = income, then the category colours.
  'chart-1': lightBase.paperAccent,
  'chart-2': '#a9b9f3',
  'chart-3': lightCategories.lavender,
  'chart-4': lightCategories.amber,
  'chart-5': lightCategories.teal,
  'category-gray': lightCategories.gray,
  'category-blue': lightCategories.blue,
  'category-green': lightCategories.green,
  'category-amber': lightCategories.amber,
  'category-pink': lightCategories.pink,
  'category-lavender': lightCategories.lavender,
  'category-teal': lightCategories.teal,
  'category-red': lightCategories.red,
  'category-gold': lightCategories.gold,
  'category-indigo': lightCategories.indigo,

  sidebar: lightBase.paperSurface,
  'sidebar-foreground': lightBase.paperText,
  'sidebar-primary': lightBase.paperAccent,
  'sidebar-primary-foreground': '#ffffff',
  'sidebar-accent': lightBase.paperSubtle,
  'sidebar-accent-foreground': lightBase.paperText,
  'sidebar-border': lightBase.paperBorder,
  'sidebar-ring': lightBase.paperAccent,
}

const darkBase = {
  paperBg: '#0c0c0e',
  paperSurface: '#17171a',
  paperSubtle: '#232327',
  paperBorder: '#2e2e34',
  paperText: '#f4f4f6',
  paperMuted: '#a0a0aa',
  paperAccent: '#8aa2ff', // blue: links, progress, selection, charts
  expense: '#f87171',
} as const

const darkCategories = {
  gray: '#94a3b8',
  blue: '#6d8bff',
  green: '#4ade80',
  amber: '#fbbf24',
  pink: '#f472b6',
  lavender: '#a78bfa',
  teal: '#2dd4bf',
  red: '#f87171',
  gold: '#facc15',
  indigo: '#818cf8',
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
  'sea-ink-soft': '#c4c4cc',
  lagoon: darkBase.paperAccent,
  'lagoon-deep': darkBase.paperAccent,
  palm: darkBase.paperAccent,
  sand: '#121215',
  foam: darkBase.paperSurface,
  surface: 'rgba(23, 23, 26, 0.8)',
  'surface-strong': 'rgba(23, 23, 26, 0.92)',
  line: darkBase.paperBorder,
  'inset-glint': 'rgba(255, 255, 255, 0.06)',
  kicker: darkBase.paperAccent,
  'bg-base': darkBase.paperBg,
  'header-bg': 'rgba(12, 12, 14, 0.84)',
  'chip-bg': 'rgba(23, 23, 26, 0.9)',
  'chip-line': darkBase.paperBorder,
  'link-bg-hover': 'rgba(46, 46, 52, 0.8)',
  'hero-a': 'rgba(138, 162, 255, 0.16)',
  'hero-b': 'rgba(138, 162, 255, 0.08)',

  // Money semantics
  income: '#4ade80',
  'income-bg': '#12301f',
  expense: darkBase.expense,
  'expense-bg': '#3a1616',

  // shadcn semantic tokens
  background: darkBase.paperBg,
  foreground: darkBase.paperText,
  card: darkBase.paperSurface,
  'card-foreground': darkBase.paperText,
  popover: darkBase.paperSurface,
  'popover-foreground': darkBase.paperText,
  primary: darkBase.paperAccent,
  'primary-foreground': darkBase.paperBg,
  secondary: darkBase.paperSubtle,
  'secondary-foreground': darkBase.paperText,
  muted: darkBase.paperSubtle,
  'muted-foreground': darkBase.paperMuted,
  accent: darkBase.paperSubtle,
  'accent-foreground': darkBase.paperText,
  destructive: darkBase.expense,
  'destructive-foreground': darkBase.paperBg,
  border: darkBase.paperBorder,
  input: darkBase.paperBorder,
  ring: darkBase.paperAccent,

  track: '#26262b',
  ink: darkBase.paperText,
  'ink-foreground': '#111114',
  segment: '#1b1b1f',
  'segment-active': '#2c2c33',
  'card-from': '#212127',
  'card-to': '#131316',
  scrim: 'rgba(0, 0, 0, 0.6)',
  'card-shadow-near': 'rgba(0, 0, 0, 0.3)',
  'card-shadow-far': 'rgba(0, 0, 0, 0)',
  'segment-shadow': 'rgba(0, 0, 0, 0)',
  'floating-shadow': 'rgba(0, 0, 0, 0.5)',

  'chart-1': '#6d8bff',
  'chart-2': '#33407a',
  'chart-3': darkCategories.lavender,
  'chart-4': darkCategories.amber,
  'chart-5': darkCategories.teal,
  'category-gray': darkCategories.gray,
  'category-blue': darkCategories.blue,
  'category-green': darkCategories.green,
  'category-amber': darkCategories.amber,
  'category-pink': darkCategories.pink,
  'category-lavender': darkCategories.lavender,
  'category-teal': darkCategories.teal,
  'category-red': darkCategories.red,
  'category-gold': darkCategories.gold,
  'category-indigo': darkCategories.indigo,

  sidebar: darkBase.paperSurface,
  'sidebar-foreground': darkBase.paperText,
  'sidebar-primary': darkBase.paperAccent,
  'sidebar-primary-foreground': darkBase.paperBg,
  'sidebar-accent': darkBase.paperSubtle,
  'sidebar-accent-foreground': darkBase.paperText,
  'sidebar-border': darkBase.paperBorder,
  'sidebar-ring': darkBase.paperAccent,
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
