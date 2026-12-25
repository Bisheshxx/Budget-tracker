import { nextOccurrenceOnOrAfter } from '@budget/ledger/recurring/due'
import { recurringActionCopy } from '@budget/ledger/recurring/recurring-form.util'
import {
  useDeactivateRecurring,
  useDeleteRecurring,
  useHasConfirmedHistory,
  useSkipUpcoming,
} from '@budget/ledger/recurring/use-recurring'
import { useLedger } from '@budget/ledger/use-ledger'
import { View } from 'react-native'
import type { RecurringTransaction } from '@budget/domain/types/recurring.type'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { RecurringForm } from '@/features/recurring/components/RecurringForm'
import { templateLines } from '@/features/recurring/utils/recurring-screen.util'
import { confirmAction } from '@/lib/dialogs'
import { Sheet } from '@/shared/components/Sheet'

/** Add a template, or work on one: edit, skip next, deactivate, delete. */
export function RecurringSheet({
  open,
  onClose,
}: {
  /** 'new' adds one, a template opens it, null is closed. */
  open: 'new' | RecurringTransaction | null
  onClose: () => void
}) {
  const template = open === 'new' ? null : open
  return (
    <Sheet
      open={open !== null}
      title={template ? template.name : 'New recurring transaction'}
      description="Fixed commitments that post automatically when they're due."
      onClose={onClose}
    >
      {open === 'new' ? <RecurringForm onDone={onClose} /> : null}
      {template ? (
        <TemplateDetails template={template} onDone={onClose} />
      ) : null}
    </Sheet>
  )
}

function TemplateDetails(props: {
  template: RecurringTransaction
  onDone: () => void
}) {
  if (!props.template.active) return <DeleteTemplate {...props} />
  return (
    <>
      <RecurringForm {...props} />
      <ActiveActions {...props} />
    </>
  )
}

function ActiveActions({
  template,
  onDone,
}: {
  template: RecurringTransaction
  onDone: () => void
}) {
  const { today } = useLedger()
  const skipUpcoming = useSkipUpcoming()
  const deactivate = useDeactivateRecurring()
  const next = nextOccurrenceOnOrAfter(template, today)

  const askSkip = () =>
    confirmAction({
      title: `Skip ${next}?`,
      description: `${template.name} won't post on that date. Later ones still will.`,
      confirm: 'Skip',
      destructive: false,
      failure: 'Could not skip it',
      run: async () => {
        await skipUpcoming.mutateAsync({
          recurringTransactionId: template.id,
          occurrenceDate: next,
        })
        onDone()
      },
    })
  const askDeactivate = () =>
    confirmAction({
      ...recurringActionCopy('deactivate', template.name, false),
      confirm: 'Deactivate',
      failure: 'Could not deactivate it',
      run: async () => {
        await deactivate.mutateAsync(template.id)
        onDone()
      },
    })

  return (
    <View className="gap-2">
      <Button variant="outline" onPress={askSkip}>
        <Text>Skip next ({next})</Text>
      </Button>
      <Button variant="ghost" onPress={askDeactivate}>
        <Text className="text-destructive">Deactivate</Text>
      </Button>
    </View>
  )
}

function DeleteTemplate({
  template,
  onDone,
}: {
  template: RecurringTransaction
  onDone: () => void
}) {
  const { today } = useLedger()
  const remove = useDeleteRecurring()
  const { data: hasHistory = false } = useHasConfirmedHistory(template.id)

  const askDelete = () =>
    confirmAction({
      ...recurringActionCopy('delete', template.name, hasHistory),
      confirm: 'Delete',
      failure: 'Could not delete it',
      run: async () => {
        await remove.mutateAsync(template.id)
        onDone()
      },
    })

  return (
    <View className="gap-4">
      <Text>Deactivated: it no longer posts anything.</Text>
      {templateLines(template, today, null).map((line) => (
        <Text key={line} variant="muted">
          {line}
        </Text>
      ))}
      <Button variant="destructive" onPress={askDelete}>
        <Text>Delete</Text>
      </Button>
    </View>
  )
}
