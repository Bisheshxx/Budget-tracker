import { toCents } from '@budget/domain/lib/money'
import { goalTermsSchema } from '@budget/ledger/goals/goals.schema'
import { goalErrorMessage } from '@budget/ledger/goals/use-goals'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { View } from 'react-native'
import type {
  GoalTermsFormValues,
  GoalTermsInput,
} from '@budget/ledger/goals/goals.schema'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { FormError } from '@/shared/components/FormError'
import { AmountField, TextField } from '@/shared/components/TextField'

const BLANK: GoalTermsFormValues = {
  limit: '',
  rewardName: '',
  rewardAmount: '',
}

// Sets or edits a Goal's terms. When the new limit doesn't fit with the other
// goals it says why and offers "Save anyway": a warning, never a block
// (docs/adr/0015).
export function GoalTermsForm({
  defaultValues = BLANK,
  submitLabel,
  checkFit,
  onSave,
}: {
  defaultValues?: GoalTermsFormValues
  submitLabel: string
  /** The fit warnings for a limit in cents; empty when it fits. */
  checkFit: (limitCents: number) => string[]
  onSave: (input: GoalTermsInput) => Promise<void>
}) {
  const form = useForm<GoalTermsFormValues, unknown, GoalTermsInput>({
    resolver: zodResolver(goalTermsSchema),
    defaultValues,
  })
  const { control, formState } = form
  const [warnings, setWarnings] = useState<string[]>([])

  // The warnings are about the values as they were when Save was pressed, so
  // any edit retires them; the next Save checks again.
  useEffect(() => {
    const subscription = form.watch(() => setWarnings([]))
    return () => subscription.unsubscribe()
  }, [form])

  const save = async (values: GoalTermsInput) => {
    setWarnings([])
    try {
      await onSave(values)
    } catch (err) {
      form.setError('root', { message: goalErrorMessage(err) })
    }
  }
  const saveIfItFits = async (values: GoalTermsInput) => {
    const found = checkFit(toCents(values.limit))
    if (found.length > 0) setWarnings(found)
    else await save(values)
  }

  return (
    <View className="gap-5">
      <AmountField control={control} name="limit" label="Keep spending under" />
      <TextField
        control={control}
        name="rewardName"
        label="Reward"
        placeholder="e.g. Beer"
      />
      <AmountField control={control} name="rewardAmount" label="Reward costs" />
      <FormError message={formState.errors.root?.message} />

      {warnings.length > 0 ? (
        <View
          role="alert"
          className="gap-3 rounded-2xl border border-border bg-card p-4"
        >
          {warnings.map((warning) => (
            <Text key={warning}>{warning}</Text>
          ))}
          <Button
            disabled={formState.isSubmitting}
            onPress={() => void form.handleSubmit(save)()}
          >
            <Text>Save anyway</Text>
          </Button>
        </View>
      ) : (
        <Button
          disabled={formState.isSubmitting}
          onPress={() => void form.handleSubmit(saveIfItFits)()}
        >
          <Text>{formState.isSubmitting ? 'Saving…' : submitLabel}</Text>
        </Button>
      )}
    </View>
  )
}
