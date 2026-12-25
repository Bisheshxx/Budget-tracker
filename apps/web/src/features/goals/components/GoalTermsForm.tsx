import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { goalTermsSchema } from '@budget/ledger/goals/goals.schema'
import { goalErrorMessage } from '@budget/ledger/goals/use-goals'
import { toCents } from '@budget/domain/lib/money'
import { MoneyAmountField } from '#/shared/components/MoneyAmountField'
import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '#/components/ui/form'
import type {
  GoalTermsFormValues,
  GoalTermsInput,
} from '@budget/ledger/goals/goals.schema'

const BLANK: GoalTermsFormValues = {
  limit: '',
  rewardName: '',
  rewardAmount: '',
}

// Sets or edits a Goal's terms (limit, Reward name, Reward amount). Before
// saving it asks `checkFit` whether the new limit still fits with the other
// current goals; if not, it shows why with **Save anyway** and **Change**.
// The warning never blocks: Save anyway sends the same request
// (docs/adr/0015).
export function GoalTermsForm({
  defaultValues,
  submitLabel,
  checkFit,
  onSave,
  onCancel,
}: {
  defaultValues?: GoalTermsFormValues
  submitLabel: string
  /** The fit warnings for a limit in cents; empty when it fits. */
  checkFit: (limitCents: number) => string[]
  onSave: (input: GoalTermsInput) => Promise<void>
  onCancel?: () => void
}) {
  const form = useForm<GoalTermsFormValues, unknown, GoalTermsInput>({
    resolver: zodResolver(goalTermsSchema),
    defaultValues: defaultValues ?? BLANK,
  })
  const { control, handleSubmit, formState, setError } = form
  // The warnings shown for the values about to be saved; null when none.
  const [warnings, setWarnings] = useState<string[] | null>(null)

  // The warnings are about the values as they were when Save was pressed, so
  // any edit retires them; the next Save checks again.
  useEffect(() => {
    const subscription = form.watch(() => setWarnings(null))
    return () => subscription.unsubscribe()
  }, [form])

  function change() {
    setWarnings(null)
    // The button that had focus is going away: put the user on the limit.
    form.setFocus('limit')
  }

  async function save(values: GoalTermsInput, anyway: boolean) {
    if (!anyway) {
      const found = checkFit(toCents(values.limit))
      if (found.length > 0) {
        setWarnings(found)
        return
      }
    }
    setWarnings(null)
    try {
      await onSave(values)
    } catch (err) {
      setError('root', { message: goalErrorMessage(err) })
    }
  }

  return (
    <Form {...form}>
      <form
        onSubmit={handleSubmit((values) => save(values, false))}
        noValidate
        className="flex flex-col gap-3"
      >
        <MoneyAmountField
          control={control}
          name="limit"
          label="Keep spending under"
        />

        <FormField
          control={control}
          name="rewardName"
          render={({ field }) => (
            <FormItem>
              <div className="flex items-baseline justify-between gap-2">
                <FormLabel>Reward</FormLabel>
                <FormMessage className="mt-0" />
              </div>
              <FormControl>
                <Input placeholder="e.g. Beer" {...field} />
              </FormControl>
            </FormItem>
          )}
        />

        <MoneyAmountField
          control={control}
          name="rewardAmount"
          label="Reward costs"
        />

        {formState.errors.root && (
          <p className="text-sm text-destructive">
            {formState.errors.root.message}
          </p>
        )}

        {warnings ? (
          <div
            role="alert"
            className="flex flex-col gap-2 rounded-md border border-border p-3 text-sm"
          >
            {warnings.map((warning) => (
              <p key={warning}>{warning}</p>
            ))}
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={change}>
                Change
              </Button>
              <Button
                type="button"
                disabled={formState.isSubmitting}
                onClick={handleSubmit((values) => save(values, true))}
              >
                Save anyway
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex justify-end gap-2">
            {onCancel && (
              <Button type="button" variant="outline" onClick={onCancel}>
                Cancel
              </Button>
            )}
            <Button type="submit" disabled={formState.isSubmitting}>
              {formState.isSubmitting ? 'Saving…' : submitLabel}
            </Button>
          </div>
        )}
      </form>
    </Form>
  )
}
