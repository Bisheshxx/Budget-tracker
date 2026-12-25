import { Money } from '#/shared/components/Money'
import {
  deltaPercentLabel,
  deltaTone,
} from '@budget/ledger/reports/report.util'
import { cn } from '#/lib/utils'
import type { Delta } from '@budget/domain/types/report.type'

// Renders a single comparison delta as both an absolute amount and a percentage
// — e.g. "+$120 (+18%)" or "+$500 (new)". `tone` decides whether an *increase*
// reads as good (income/net) or as spending (expenses); the color follows the
// direction of change accordingly, never a pass/fail verdict on the absolute
// number. A previous Period of 0 has no percentage base, so we show "new".
export function DeltaDisplay({
  delta,
  currency,
  /** 'spend' = up is expense-toned; 'earn' = up is income-toned. */
  direction,
  className,
}: {
  delta: Delta
  currency: string
  direction: 'spend' | 'earn'
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex flex-wrap items-baseline gap-x-1.5',
        className,
      )}
    >
      <Money
        cents={delta.deltaCents}
        currency={currency}
        tone={deltaTone(delta, direction)}
        signed
      />
      <span className="whitespace-nowrap text-xs text-muted-foreground">
        ({deltaPercentLabel(delta)})
      </span>
    </span>
  )
}
