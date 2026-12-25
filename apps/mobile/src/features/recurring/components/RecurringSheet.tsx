import { nextOccurrenceOnOrAfter } from '@budget/ledger/recurring/due'
import { recurringActionCopy } from '@budget/ledger/recurring/recurring-form.util'
import {
  useDeactivateRecurring,
  useDeleteRecurring,
  useHasConfirmedHistory,
  useSkipUpcoming,
} from '@budget/ledger/recurring/use-recurring'
import { useLedger } from '@budget/ledger/use-ledger'
import type { RecurringTransaction } from '@budget/domain/types/recurring.type'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { RecurringForm } from '@/features/recurring/components/RecurringForm'
import { confirmAction } from '@/lib/dialogs'
import { showToast } from '@/lib/toast-store'
import { DeleteButton } from '@/shared/components/DeleteButton'
import { Sheet, SheetHeader, useCloseSheet } from '@/shared/components/Sheet'
import { shortDate } from '@/shared/utils/date-text.util'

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
      label={template ? 'Recurring transaction' : 'New recurring transaction'}
      onClose={onClose}
    >
      {template ? (
        <Template template={template} />
      ) : (
        <>
          <SheetHeader title="New recurring" />
          <RecurringForm />
        </>
      )}
    </Sheet>
  )
}

function Template({ template }: { template: RecurringTransaction }) {
  if (template.active) {
    return (
      <>
        <SheetHeader title={template.name} />
        <RecurringForm template={template} />
        <ActiveActions template={template} />
      </>
    )
  }
  return (
    <>
      <SheetHeader
        title={template.name}
        description="Deactivated: it no longer posts anything."
      />
      <DeleteTemplate template={template} />
    </>
  )
}

function ActiveActions({ template }: { template: RecurringTransaction }) {
  const { today } = useLedger()
  const close = useCloseSheet()
  const skipUpcoming = useSkipUpcoming()
  const deactivate = useDeactivateRecurring()
  const next = nextOccurrenceOnOrAfter(template, today)
  const nextLabel = shortDate(next)

  const askSkip = () =>
    confirmAction({
      title: `Skip ${nextLabel}?`,
      description: `${template.name} won't post on that date. Later ones still will.`,
      confirm: 'Skip',
      destructive: false,
      failure: 'Could not skip it',
      run: async () => {
        await skipUpcoming.mutateAsync({
          recurringTransactionId: template.id,
          occurrenceDate: next,
        })
        showToast(`${template.name} skips ${nextLabel}`)
        close()
      },
    })
  const askDeactivate = () =>
    confirmAction({
      ...recurringActionCopy('deactivate', template.name, false),
      confirm: 'Deactivate',
      failure: 'Could not deactivate it',
      run: async () => {
        await deactivate.mutateAsync(template.id)
        showToast(`${template.name} deactivated`)
        close()
      },
    })

  return (
    <>
      <Button variant="outline" onPress={askSkip}>
        <Text>Skip {nextLabel}</Text>
      </Button>
      <Button variant="outline" onPress={askDeactivate}>
        <Text className="text-expense">Deactivate</Text>
      </Button>
    </>
  )
}

function DeleteTemplate({ template }: { template: RecurringTransaction }) {
  const close = useCloseSheet()
  const remove = useDeleteRecurring()
  const { data: hasHistory = false } = useHasConfirmedHistory(template.id)

  const askDelete = () =>
    confirmAction({
      ...recurringActionCopy('delete', template.name, hasHistory),
      confirm: 'Delete',
      failure: 'Could not delete it',
      run: async () => {
        await remove.mutateAsync(template.id)
        showToast(`${template.name} deleted`)
        close()
      },
    })

  return (
    <DeleteButton
      label="Delete"
      disabled={remove.isPending}
      onPress={askDelete}
    />
  )
}
