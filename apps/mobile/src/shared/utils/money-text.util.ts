import { formatMoney } from '@budget/domain/lib/money'

/**
 * An amount as text, for sentences: formatMoney's, with a true minus sign as
 * in the design. `signed` adds a + to positive amounts.
 */
export function money(
  cents: number,
  currency: string,
  { signed = false }: { signed?: boolean } = {},
): string {
  // The + is written by hand: Hermes on iOS ignores Intl's `signDisplay`.
  const plus = signed && cents > 0 ? '+' : ''
  return plus + formatMoney(cents, currency).replace('-', '−')
}
