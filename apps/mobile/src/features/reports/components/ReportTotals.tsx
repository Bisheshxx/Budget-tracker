import { View } from 'react-native'
import type { ReactNode } from 'react'
import type { PeriodComparison } from '@budget/domain/types/report.type'
import { Card } from '@/components/ui/card'
import { Text } from '@/components/ui/text'
import { cn } from '@/lib/utils'
import { Money } from '@/shared/components/Money'
import { CHANGE_CLASS, spendingChange } from '@/shared/utils/change.util'

/** The window's spending against the one before, then income and what's left. */
export function ReportTotals({
  heading,
  currency,
  comparison: { expenses, income, net },
  hasTrend,
  children,
}: {
  heading: string
  currency: string
  comparison: PeriodComparison
  /** There is enough history for the change to mean something. */
  hasTrend: boolean
  /** The line under the total: which days it covers. */
  children: ReactNode
}) {
  const change = spendingChange(expenses, 'total')
  return (
    <>
      <View className="gap-1.5">
        <Text className="text-muted-foreground">{heading}</Text>
        <View className="flex-row flex-wrap items-baseline gap-x-2.5">
          <Money
            cents={expenses.currentCents}
            currency={currency}
            className="font-extrabold text-[40px] leading-[44px] tracking-[-1.2px]"
          />
          {hasTrend ? (
            <Text className={cn('font-extrabold', CHANGE_CLASS[change.tone])}>
              {change.text}
            </Text>
          ) : null}
        </View>
        {children}
      </View>
      <View className="flex-row gap-3">
        <Total label="Income">
          <Money
            cents={income.currentCents}
            currency={currency}
            tone="income"
            fit
            className="text-[22px]"
          />
        </Total>
        <Total label="Remaining">
          <Money
            cents={net.currentCents}
            currency={currency}
            tone={net.currentCents < 0 ? 'expense' : 'neutral'}
            fit
            className="text-[22px]"
          />
        </Total>
      </View>
    </>
  )
}

function Total({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Card className="flex-1 gap-2 p-4">
      <Text variant="label" className="font-bold">
        {label}
      </Text>
      {children}
    </Card>
  )
}
