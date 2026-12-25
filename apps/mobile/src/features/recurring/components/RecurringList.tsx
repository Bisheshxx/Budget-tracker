import { useCategoryLookup } from '@budget/ledger/categories/use-category-lookup'
import { useEntryAuthors } from '@budget/ledger/households/use-entry-authors'
import { useRecurringTransactions } from '@budget/ledger/recurring/use-recurring'
import { useLedger } from '@budget/ledger/use-ledger'
import { Pressable, View } from 'react-native'
import type { RecurringTransaction } from '@budget/domain/types/recurring.type'
import { Card } from '@/components/ui/card'
import { Text } from '@/components/ui/text'
import { templateLines } from '@/features/recurring/utils/recurring-screen.util'
import { CategoryAvatar } from '@/shared/components/CategoryIcon'
import { Money } from '@/shared/components/Money'

/** The Household's templates, active first; pressing one opens it. */
export function RecurringList({
  onOpen,
}: {
  onOpen: (template: RecurringTransaction) => void
}) {
  const { recurringTransactions, loading, isError } = useRecurringTransactions()

  if (loading) return <Text variant="muted">Loading…</Text>
  if (isError) {
    return (
      <Text variant="muted">
        Couldn't load your recurring transactions. Pull to try again.
      </Text>
    )
  }
  if (recurringTransactions.length === 0) {
    return (
      <Text variant="muted">
        You haven't set up any recurring transactions yet. Add fixed costs like
        rent or a gym membership, or income like a paycheck, so they post
        automatically when due.
      </Text>
    )
  }

  return (
    <>
      <Templates
        templates={recurringTransactions.filter((r) => r.active)}
        onOpen={onOpen}
      />
      <Templates
        title="Deactivated"
        templates={recurringTransactions.filter((r) => !r.active)}
        onOpen={onOpen}
      />
    </>
  )
}

function Templates({
  title,
  templates,
  onOpen,
}: {
  title?: string
  templates: RecurringTransaction[]
  onOpen: (template: RecurringTransaction) => void
}) {
  if (templates.length === 0) return null
  return (
    <View className="gap-2">
      {title ? <Text variant="muted">{title}</Text> : null}
      <Card className="gap-0 overflow-hidden py-2">
        {templates.map((template) => (
          <TemplateRow
            key={template.id}
            template={template}
            onPress={() => onOpen(template)}
          />
        ))}
      </Card>
    </View>
  )
}

function TemplateRow({
  template,
  onPress,
}: {
  template: RecurringTransaction
  onPress: () => void
}) {
  const { ledger, today } = useLedger()
  const { categoryFor } = useCategoryLookup()
  const { authorOf } = useEntryAuthors()
  const owner = authorOf({ createdBy: template.createdBy })

  return (
    <Pressable
      role="button"
      className="flex-row items-center gap-3 px-4 py-3 active:bg-accent"
      onPress={onPress}
    >
      <CategoryAvatar category={categoryFor(template.categoryId)} />
      <View className="flex-1">
        <Text className="font-medium" numberOfLines={1}>
          {template.name}
        </Text>
        {templateLines(template, today, owner).map((line) => (
          <Text key={line} variant="muted" className="text-xs">
            {line}
          </Text>
        ))}
      </View>
      <Money
        cents={template.amountCents}
        currency={ledger?.currency ?? 'USD'}
        tone={template.kind}
      />
    </Pressable>
  )
}
