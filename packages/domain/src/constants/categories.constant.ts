export const CATEGORY_PAGE_SIZE = 20

// Curated swatch palette offered when creating a category. These are category
// data values persisted to `categories.color_hex` (chosen per category), not UI
// theme tokens, so the apps' no-raw-hex design-token rule does not apply.
export const CATEGORY_COLORS = [
  '#888780',
  '#378ADD',
  '#639922',
  '#BA7517',
  '#D4537E',
  '#7F77DD',
  '#2BB3A3',
  '#E0533D',
  '#C9A227',
  '#5A6ACF',
] as const

export const DEFAULT_CATEGORY_COLOR = CATEGORY_COLORS[0]

// What each color is called where people pick one (e.g. a swatch's label for
// screen readers), so no one has to read a hex code.
export const CATEGORY_COLOR_NAMES: Record<
  (typeof CATEGORY_COLORS)[number],
  string
> = {
  '#888780': 'Gray',
  '#378ADD': 'Blue',
  '#639922': 'Green',
  '#BA7517': 'Amber',
  '#D4537E': 'Pink',
  '#7F77DD': 'Lavender',
  '#2BB3A3': 'Teal',
  '#E0533D': 'Red',
  '#C9A227': 'Gold',
  '#5A6ACF': 'Indigo',
}

// The theme token each swatch is drawn with (docs/adr/0017). The stored hex is
// the category's identity; the token (`--category-<name>` on the web, the same
// key in @budget/tokens for mobile) gives the Graphite colour for light or dark.
export const CATEGORY_COLOR_TOKENS: Record<
  (typeof CATEGORY_COLORS)[number],
  `category-${string}`
> = {
  '#888780': 'category-gray',
  '#378ADD': 'category-blue',
  '#639922': 'category-green',
  '#BA7517': 'category-amber',
  '#D4537E': 'category-pink',
  '#7F77DD': 'category-lavender',
  '#2BB3A3': 'category-teal',
  '#E0533D': 'category-red',
  '#C9A227': 'category-gold',
  '#5A6ACF': 'category-indigo',
}

// The icons a category may use, stored on it by key (e.g. 'home'). Each app
// maps the key to its own icon component (web: CategoryIcon's lucide
// registry, typed against this list so the two can't drift). The first entry
// is the default for a new category.
export const CATEGORY_ICON_NAMES = [
  'home',
  'utensils',
  'shopping-cart',
  'coffee',
  'car',
  'bus',
  'plane',
  'cat',
  'heart',
  'stethoscope',
  'dumbbell',
  'tv',
  'music',
  'book-open',
  'gift',
  'briefcase',
  'banknote',
  'piggy-bank',
  'wallet',
  'zap',
  'wifi',
  'smartphone',
  'wrench',
  'tag',
] as const

export type CategoryIconName = (typeof CATEGORY_ICON_NAMES)[number]

export const isCategoryIconName = (
  name: string | null | undefined,
): name is CategoryIconName =>
  name != null && (CATEGORY_ICON_NAMES as readonly string[]).includes(name)
