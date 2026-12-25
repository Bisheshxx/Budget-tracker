import type { CURRENCIES } from '@budget/domain/constants/currency.constant'

export type CurrencyCode = (typeof CURRENCIES)[number]

/** Every currency the app offers, in the order it offers them. */
export const CURRENCY_CHOICES: readonly {
  code: CurrencyCode
  symbol: string
  name: string
}[] = [
  { code: 'USD', symbol: '$', name: 'US dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British pound' },
  { code: 'NPR', symbol: 'Rs', name: 'Nepalese rupee' },
  { code: 'AUD', symbol: 'A$', name: 'Australian dollar' },
  { code: 'CAD', symbol: 'C$', name: 'Canadian dollar' },
  { code: 'NZD', symbol: 'NZ$', name: 'New Zealand dollar' },
  { code: 'JPY', symbol: '¥', name: 'Japanese yen' },
  { code: 'INR', symbol: '₹', name: 'Indian rupee' },
]

/** What stands before an amount being typed, and in an empty amount field. */
export function currencySymbol(code: string): string {
  return CURRENCY_CHOICES.find((choice) => choice.code === code)?.symbol ?? code
}
