import { useCategoryLookup } from '@budget/ledger/categories/use-category-lookup'
import { CategoryChip } from '#/shared/components/CategoryChip'
import { Money } from '#/shared/components/Money'
import { Card, CardContent, CardHeader, CardTitle } from '#/components/ui/card'
import { DeltaDisplay } from './DeltaDisplay'
import type {
  CategoryDelta,
  PeriodComparison,
} from '@budget/domain/types/report.type'

// Comparison for the selected reporting window vs. the previous matching
// window. Overall income, expenses, and remaining from income are shown as both an amount and a percentage change, then a
// per-category breakdown so the user sees which categories drove the change.
export function PeriodComparisonCard({
  comparison,
  currency,
}: {
  comparison: PeriodComparison
  currency: string
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Current view vs. previous</CardTitle>
        <p className="text-sm text-muted-foreground">
          How your Cashflow compares with the previous matching window.
        </p>
      </CardHeader>
      <CardContent className="flex flex-col gap-6">
        <div className="grid grid-cols-[repeat(auto-fit,minmax(11rem,1fr))] gap-3">
          <OverallRow
            label="Income"
            currency={currency}
            comparison={comparison.income}
            direction="earn"
          />
          <OverallRow
            label="Expenses"
            currency={currency}
            comparison={comparison.expenses}
            direction="spend"
          />
          <OverallRow
            label="Remaining"
            currency={currency}
            comparison={comparison.net}
            direction="earn"
          />
        </div>

        <CategoryComparison
          breakdown={comparison.byCategory}
          currency={currency}
        />
      </CardContent>
    </Card>
  )
}

function OverallRow({
  label,
  currency,
  comparison,
  direction,
}: {
  label: string
  currency: string
  comparison: PeriodComparison['income']
  direction: 'spend' | 'earn'
}) {
  return (
    <div className="rounded-xl border border-border px-4 py-3">
      <p className="text-xs font-semibold text-muted-foreground">{label}</p>
      <Money
        cents={comparison.currentCents}
        currency={currency}
        tone="neutral"
        signed={label === 'Remaining'}
        className="mt-1 block text-lg font-bold"
      />
      <DeltaDisplay
        delta={comparison}
        currency={currency}
        direction={direction}
        className="mt-1"
      />
    </div>
  )
}

// Per-category expense comparison. Resolves each categoryId to a real Category
// (null → the seeded Uncategorized row, mirroring CashflowSummary) so the labels
// match the rest of the app.
function CategoryComparison({
  breakdown,
  currency,
}: {
  breakdown: CategoryDelta[]
  currency: string
}) {
  const { categoryFor } = useCategoryLookup()

  if (breakdown.length === 0) {
    return (
      <div>
        <h3 className="text-sm font-semibold">By category</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          No expenses in either window.
        </p>
      </div>
    )
  }

  return (
    <div>
      <h3 className="text-sm font-semibold">By category</h3>
      <ul className="mt-3 flex flex-col gap-3">
        {breakdown.map((cat) => (
          <li
            key={cat.categoryId ?? 'uncategorized'}
            className="flex items-center justify-between gap-4"
          >
            <CategoryChip
              category={categoryFor(cat.categoryId)}
              className="text-sm"
            />
            <DeltaDisplay delta={cat} currency={currency} direction="spend" />
          </li>
        ))}
      </ul>
    </div>
  )
}
