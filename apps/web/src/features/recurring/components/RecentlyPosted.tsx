import { useState } from 'react'
import {
  useRecentlyPosted,
  useUndoOccurrence,
} from '@budget/ledger/recurring/use-recurring'
import { QuickAddForm } from '#/shared/components/QuickAddForm'
import { useLedger } from '@budget/ledger/use-ledger'
import { useHouseholds } from '@budget/ledger/households/use-households'
import { postedEntryPermissions } from '@budget/ledger/recurring/posted-permissions'
import { useDialog } from '#/shared/hooks/use-dialog'
import { DIALOG } from '#/shared/stores/ui-store'
import { Dialog as StoreDialog } from '#/shared/components/Dialog'
import { Money } from '#/shared/components/Money'
import { Button } from '#/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '#/components/ui/card'
import type { RecentlyPostedItem } from '@budget/api/recurring/IRecurringTransactionRepository'
import type { Transaction } from '@budget/domain/types/transaction.type'

// Dashboard "Recently posted" card: recurring occurrences the server has
// auto-posted this Period. Nothing needs confirming — this is purely
// informational, with a quick Edit (amount/date correction) and Undo (delete
// the posted transaction, flip the occurrence back to skipped) per row, each
// shown only to people allowed to do it (see posted-permissions). Renders
// nothing while nothing has posted.
export function RecentlyPosted() {
  const { items, loading } = useRecentlyPosted()
  const { ledger } = useLedger()
  const { active } = useHouseholds()
  const { canEdit, canUndo } = postedEntryPermissions(active)
  const editDialog = useDialog(DIALOG.editRecentlyPosted)
  const undoDialog = useDialog(DIALOG.confirmUndoRecurring)
  const [editing, setEditing] = useState<Transaction | null>(null)
  const [pendingUndo, setPendingUndo] = useState<RecentlyPostedItem | null>(
    null,
  )

  // Quietly absent until there's something to show — no empty card.
  if (loading || items.length === 0) return null

  const currency = ledger?.currency ?? 'USD'

  return (
    <Card className="flex min-h-0 flex-col lg:flex-1">
      <CardHeader>
        <CardTitle>Recently posted</CardTitle>
        <CardDescription>
          {canEdit || canUndo
            ? 'Recurring transactions auto-posted this Period. Edit if the amount or date needs a correction, or Undo to remove one.'
            : 'Recurring transactions auto-posted this Period. Ask the Admin to correct or remove one.'}
        </CardDescription>
      </CardHeader>
      <CardContent className="max-h-72 min-h-0 overflow-y-auto overscroll-contain pr-3 lg:max-h-none lg:flex-1">
        <ul className="flex flex-col divide-y">
          {items.map((item) => (
            <li
              key={item.occurrence.id}
              className="flex items-center justify-between gap-3 py-3"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">
                  {item.recurringTransaction.name}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {item.recurringTransaction.kind === 'income'
                    ? 'Income'
                    : 'Expense'}{' '}
                  · {item.occurrence.occurrenceDate}
                </p>
                {item.transaction.note &&
                  item.transaction.note !== item.recurringTransaction.name && (
                    <p className="truncate text-xs text-muted-foreground">
                      {item.transaction.note}
                    </p>
                  )}
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <Money
                  cents={item.transaction.amountCents}
                  currency={currency}
                  tone={item.recurringTransaction.kind}
                />
                {canEdit && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setEditing(item.transaction)
                      editDialog.open()
                    }}
                  >
                    Edit
                  </Button>
                )}
                {canUndo && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setPendingUndo(item)
                      undoDialog.open()
                    }}
                  >
                    Undo
                  </Button>
                )}
              </div>
            </li>
          ))}
        </ul>
      </CardContent>

      <StoreDialog name={DIALOG.editRecentlyPosted} title="Edit transaction">
        {editing && (
          <QuickAddForm
            transaction={editing}
            onSuccess={() => {
              setEditing(null)
              editDialog.close()
            }}
          />
        )}
      </StoreDialog>

      <ConfirmUndoDialog
        item={pendingUndo}
        onClose={() => setPendingUndo(null)}
      />
    </Card>
  )
}

// Undo deletes a real transaction (unlike the old no-confirm skip, which never
// created one), so it goes through a confirm step.
function ConfirmUndoDialog({
  item,
  onClose,
}: {
  item: RecentlyPostedItem | null
  onClose: () => void
}) {
  const skip = useUndoOccurrence()
  const { close } = useDialog(DIALOG.confirmUndoRecurring)
  const [error, setError] = useState<string | null>(null)

  async function onConfirm() {
    if (!item) return
    setError(null)
    try {
      await skip.mutateAsync(item.occurrence)
      onClose()
      close()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not undo this')
    }
  }

  return (
    <StoreDialog
      name={DIALOG.confirmUndoRecurring}
      title={item ? `Undo ${item.recurringTransaction.name}?` : 'Undo?'}
      description="This deletes the transaction it posted. It won't post again for this date unless you edit the template."
    >
      <div className="flex flex-col gap-4">
        {error && <p className="text-sm text-destructive">{error}</p>}
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={close} disabled={skip.isPending}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={onConfirm}
            disabled={skip.isPending}
          >
            {skip.isPending ? 'Undoing…' : 'Undo'}
          </Button>
        </div>
      </div>
    </StoreDialog>
  )
}
