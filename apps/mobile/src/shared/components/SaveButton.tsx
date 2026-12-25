import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'

/** Saves a settings form: only once something has changed. */
export function SaveButton({
  formState,
  onPress,
}: {
  formState: {
    isDirty: boolean
    isSubmitting: boolean
    isSubmitSuccessful: boolean
  }
  onPress: () => void
}) {
  const saved = formState.isSubmitSuccessful && !formState.isDirty
  return (
    <Button
      disabled={formState.isSubmitting || !formState.isDirty}
      onPress={onPress}
    >
      <Text>
        {formState.isSubmitting
          ? 'Saving…'
          : saved
            ? 'Changes saved'
            : 'Save changes'}
      </Text>
    </Button>
  )
}
