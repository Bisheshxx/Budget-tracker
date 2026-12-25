import { Text } from '@/components/ui/text'
import { cn } from '@/lib/utils'
import { money } from '@/shared/utils/money-text.util'

type Tone = 'income' | 'expense' | 'neutral'

const TONE_CLASS: Record<Tone, string> = {
  income: 'text-income',
  expense: 'text-expense',
  neutral: 'text-foreground',
}

/**
 * The one way the app shows an amount on its own (the twin of the web's
 * Money): integer cents, coloured by `tone`, bold with tabular figures so
 * columns line up. An amount inside a sentence uses `money()`.
 */
export function Money({
  cents,
  currency,
  tone = 'neutral',
  signed = false,
  fit = false,
  className,
}: {
  cents: number
  currency: string
  tone?: Tone
  /** Force a leading + on positive amounts (zero never gets a sign). */
  signed?: boolean
  /** Shrink a large figure rather than cut it off. */
  fit?: boolean
  className?: string
}) {
  return (
    <Text
      className={cn('font-bold tabular-nums', TONE_CLASS[tone], className)}
      numberOfLines={1}
      adjustsFontSizeToFit={fit}
    >
      {money(cents, currency, { signed })}
    </Text>
  )
}
