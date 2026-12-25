import { useCategoryLookup } from '@budget/ledger/categories/use-category-lookup'
import { useEntryAuthors } from '@budget/ledger/households/use-entry-authors'
import { useRecurringTransactions } from '@budget/ledger/recurring/use-recurring'
import { View } from 'react-native'
import type { RecurringTransaction } from '@budget/domain/types/recurring.type'
import { Card } from '@/components/ui/card'
import { Text } from '@/components/ui/text'
import { templateLine } from '@/features/recurring/utils/recurring-screen.util'
import { CategoryAvatar } from '@/shared/components/CategoryIcon'
import { LoadError } from '@/shared/components/ErrorState'
import { SkeletonRows } from '@/shared/components/Skeleton'
import { ListRow } from '@/shared/components/ListRow'
import { Money } from '@/shared/components/Money'
import { SectionTitle } from '@/shared/components/SectionTitle'
import { useLedgerSettings } from '@/shared/hooks/use-ledger-settings'

type Open = (template: RecurringTransaction) => void

/** The Household's templates, active first; pressing one opens it. */
export function RecurringList({ onOpen }: { onOpen: Open }) {
  const { recurringTransactions, loading, isError } = useRecurringTransactions()
  const active = recurringTransactions.filter((r) => r.active)
  const stopped = recurringTransactions.filter((r) => !r.active)

  if (loading) return <SkeletonRows count={4} />
  if (recurringTransactions.length === 0) {
    if (isError) return <LoadError />
    return (
      <Card className="p-[18px]">
        <Text variant="muted">
          Nothing repeats yet. Add rent, a membership or your salary.
        </Text>
      </Card>
    )
  }
  return (
    <>
      {active.length > 0 ? (
        <Templates templates={active} onOpen={onOpen} />
      ) : null}
      {stopped.length > 0 ? (
        <View className="gap-2.5">
          <SectionTitle small title="Deactivated" />
          <Templates templates={stopped} onOpen={onOpen} />
        </View>
      ) : null}
    </>
  )
}

function Templates({
  templates,
  onOpen,
}: {
  templates: RecurringTransaction[]
  onOpen: Open
}) {
  const { currency, today } = useLedgerSettings()
  const { categoryFor } = useCategoryLookup()
  const { authorOf } = useEntryAuthors()

  return (
    <Card className="px-4 py-1">
      {templates.map((template, index) => {
        const income = template.kind === 'income'
        return (
          <ListRow
            key={template.id}
            leading={
              <CategoryAvatar category={categoryFor(template.categoryId)} />
            }
            title={template.name}
            subtitle={templateLine(
              template,
              today,
              authorOf({ createdBy: template.createdBy }),
            )}
            trailing={
              <Money
                cents={income ? template.amountCents : -template.amountCents}
                currency={currency}
                tone={income ? 'income' : 'neutral'}
                signed={income}
              />
            }
            divider={index < templates.length - 1}
            onPress={() => onOpen(template)}
          />
        )
      })}
    </Card>
  )
}
