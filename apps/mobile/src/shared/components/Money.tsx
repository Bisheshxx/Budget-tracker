import { formatMoney } from '@budget/domain/lib/money'
import { Text } from '@/components/ui/text'
import { cn } from '@/lib/utils'

type Tone = 'income' | 'expense' | 'neutral'

const TONE_CLASS: Record<Tone, string> = {
  income: 'text-income',
  expense: 'text-expense',
  neutral: 'text-foreground',
}

/**
 * The one way the app shows an amount (the twin of the web's Money): integer
 * cents through formatMoney, coloured by `tone`, with tabular figures so
 * columns line up.
 */
export function Money({
  cents,
  currency,
  tone = 'neutral',
  signed = false,
  className,
}: {
  cents: number
  currency: string
  tone?: Tone
  /** Force a leading + on positive amounts (zero never gets a sign). */
  signed?: boolean
  className?: string
}) {
  return (
    <Text
      className={cn('tabular-nums', TONE_CLASS[tone], className)}
      numberOfLines={1}
    >
      {formatMoney(
        cents,
        currency,
        signed ? { signDisplay: 'exceptZero' } : undefined,
      )}
    </Text>
  )
}
