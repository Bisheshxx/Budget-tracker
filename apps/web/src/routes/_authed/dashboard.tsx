import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Button } from '#/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '#/components/ui/card'
import { Dialog } from '#/shared/components/Dialog'
import { useDialog } from '#/shared/hooks/use-dialog'
import { DIALOG } from '#/shared/stores/ui-store'
import { QuickAddForm } from '#/shared/components/QuickAddForm'
import { CashflowSummary } from '#/features/transactions/components/CashflowSummary'
import { RecentTransactions } from '#/features/transactions/components/RecentTransactions'
import { RecentlyPosted } from '#/features/recurring/components/RecentlyPosted'
import { CategoryCreateForm } from '#/features/categories/components/CategoryCreateForm'
import { rangeSearchSchema } from '@budget/domain/schemas/transaction.schema'
import {
  formatRangeLabel,
  searchToRange,
} from '@budget/domain/utils/range.util'
import type { QuickAddFormValues } from '@budget/domain/schemas/transaction.schema'
import type { Transaction } from '@budget/domain/types/transaction.type'

// Protected shell: the Cashflow summary (issue 05) plus quick-add + recent list
// (issue 03). `?from=&to=` re-scopes the summary card and the list to a Range
// (PRD B); absent/invalid params leave both on the current Period.
export const Route = createFileRoute('/_authed/dashboard')({
  validateSearch: (search) => rangeSearchSchema.parse(search),
  component: DashboardPage,
})

function DashboardPage() {
  // One Range drives both the card and the list below it; searchToRange owns
  // the "active only when both ends resolved and not inverted" rule.
  const { from, to } = Route.useSearch()
  const activeRange = searchToRange(from, to)

  const quickAdd = useDialog(DIALOG.quickAdd)
  const editTransaction = useDialog(DIALOG.editTransaction)
  const createCategory = useDialog(DIALOG.createCategory)
  // Draft preserves the in-progress transaction across the create-category dialog
  // swap (the add/edit form unmounts while the category dialog is open).
  const [draft, setDraft] = useState<QuickAddFormValues | null>(null)
  // The transaction being edited; null means the quick-add (create) flow. Also
  // decides which dialog the create-category swap returns to.
  const [editing, setEditing] = useState<Transaction | null>(null)

  function openQuickAdd() {
    setDraft(null)
    setEditing(null)
    quickAdd.open()
  }

  function openEdit(tx: Transaction) {
    setDraft(null)
    setEditing(tx)
    editTransaction.open()
  }

  // After creating a category mid-edit/add, reopen whichever form was active.
  function reopenTransactionForm() {
    if (editing) editTransaction.open()
    else quickAdd.open()
  }

  return (
    <main className="mx-auto w-full max-w-[98.5rem] px-4 py-6 lg:py-8">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
      </div>

      {/* On lg+ the row has a definite height so the two columns end on the
          same line: the left column's Recently posted card stretches to fill,
          the right card's list scrolls inside it. Below lg they stack at their
          natural heights. */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:h-[calc(100dvh-12rem)] lg:min-h-[40rem] lg:grid-cols-12">
        <div className="flex min-h-0 flex-col gap-6 lg:col-span-5">
          <CashflowSummary range={activeRange} />
          <RecentlyPosted />
        </div>

        <Card className="flex min-h-0 flex-col lg:col-span-7">
          <CardHeader className="gap-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              {/* Heading mirrors the card above: the Range when active, else the
                  default recent-transactions title. */}
              <CardTitle>
                {activeRange
                  ? formatRangeLabel(activeRange)
                  : 'Recent transactions'}
              </CardTitle>
              <Button onClick={openQuickAdd}>Add transaction</Button>
            </div>
          </CardHeader>
          {/* Fixed-height, internally scrolling list so the card keeps its size
              however many transactions there are; infinite scroll loads more
              as the bottom of this box comes into view. */}
          <CardContent className="h-[32rem] min-h-0 overflow-y-auto overscroll-contain pr-3 lg:h-auto lg:flex-1">
            <RecentTransactions range={activeRange} onEdit={openEdit} />
          </CardContent>
        </Card>
      </div>

      <Dialog name={DIALOG.quickAdd} title="Add transaction">
        <QuickAddForm
          defaultValues={draft ?? undefined}
          onSuccess={() => {
            setDraft(null)
            quickAdd.close()
          }}
          onCreateCategory={(current) => {
            // Stash the in-progress transaction, then swap to the category dialog
            // (opening it closes quick-add via the single-active store).
            setDraft(current)
            createCategory.open()
          }}
        />
      </Dialog>

      <Dialog name={DIALOG.editTransaction} title="Edit transaction">
        {editing && (
          <QuickAddForm
            transaction={editing}
            defaultValues={draft ?? undefined}
            onSuccess={() => {
              setDraft(null)
              setEditing(null)
              editTransaction.close()
            }}
            onCreateCategory={(current) => {
              setDraft(current)
              createCategory.open()
            }}
          />
        )}
      </Dialog>

      <Dialog name={DIALOG.createCategory} title="New category">
        <CategoryCreateForm
          onSuccess={(category) => {
            // Restore the draft with the new category pre-selected, then reopen
            // whichever form (add/edit) was active. The draft was stashed in
            // onCreateCategory before this dialog opened, so it must exist here.
            setDraft((d) => {
              if (!d) throw new Error('expected a stashed transaction draft')
              return { ...d, categoryId: category.id }
            })
            reopenTransactionForm()
          }}
          onCancel={reopenTransactionForm}
        />
      </Dialog>
    </main>
  )
}
