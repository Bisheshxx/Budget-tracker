import { toCents } from '@budget/domain/lib/money'
import { goalTermsSchema } from '@budget/ledger/goals/goals.schema'
import { goalErrorMessage } from '@budget/ledger/goals/use-goals'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { View } from 'react-native'
import type { ReactNode } from 'react'
import type { CurrentGoalWindow } from '@budget/domain/types/goal.type'
import type {
  GoalTermsFormValues,
  GoalTermsInput,
} from '@budget/ledger/goals/goals.schema'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Text } from '@/components/ui/text'
import { goalPreview } from '@/features/goals/utils/goal-screen.util'
import { isUnexpected } from '@/lib/errors'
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
  window,
  currency,
  checkFit,
  onSave,
  children,
}: {
  defaultValues?: GoalTermsFormValues
  submitLabel: string
  /** The window the goal is for. */
  window: CurrentGoalWindow
  currency: string
  /** The fit warnings for a limit in cents; empty when it fits. */
  checkFit: (limitCents: number) => string[]
  onSave: (input: GoalTermsInput) => Promise<void>
  /** More choices, after the amounts. */
  children?: ReactNode
}) {
  const form = useForm<GoalTermsFormValues, unknown, GoalTermsInput>({
    resolver: zodResolver(goalTermsSchema),
    defaultValues,
  })
  const { control, formState } = form
  const { cadence } = window
  const [warnings, setWarnings] = useState<string[]>([])

  // The warnings are about the values as they were when Save was pressed, so
  // any edit retires them; the next Save checks again.
  useEffect(() => {
    const subscription = form.watch(() => setWarnings([]))
    return () => subscription.unsubscribe()
  }, [form])
  useEffect(() => setWarnings([]), [cadence])

  const save = async (values: GoalTermsInput) => {
    setWarnings([])
    try {
      await onSave(values)
    } catch (err) {
      form.setError('root', {
        message: isUnexpected(err)
          ? 'Could not save your goal'
          : goalErrorMessage(err),
      })
    }
  }
  const saveIfItFits = async (values: GoalTermsInput) => {
    const found = checkFit(toCents(values.limit))
    if (found.length > 0) setWarnings(found)
    else await save(values)
  }
  const warned = warnings.length > 0

  return (
    <>
      <TextField
        control={control}
        name="rewardName"
        label="Reward"
        placeholder="e.g. Concert tickets"
      />
      <View className="flex-row gap-3">
        <AmountField
          control={control}
          name="limit"
          label="Spend at most"
          fieldClassName="flex-1"
        />
        <AmountField
          control={control}
          name="rewardAmount"
          label="Reward costs"
          fieldClassName="flex-1"
        />
      </View>
      {children}
      <FormError message={formState.errors.root?.message} />
      <Card
        flat
        className="gap-1 px-4 py-3.5"
        role={warned ? 'alert' : undefined}
      >
        {(warned
          ? warnings
          : [goalPreview(form.watch(), window, currency)]
        ).map((line) => (
          <Text key={line} className="font-semibold text-[14px]">
            {line}
          </Text>
        ))}
      </Card>
      <Button
        disabled={formState.isSubmitting}
        onPress={() => void form.handleSubmit(warned ? save : saveIfItFits)()}
      >
        <Text>{buttonLabel(formState.isSubmitting, warned, submitLabel)}</Text>
      </Button>
    </>
  )
}

function buttonLabel(saving: boolean, warned: boolean, label: string) {
  if (saving) return 'Saving…'
  return warned ? 'Save anyway' : label
}
