import { Text } from '@/components/ui/text'

/** "New here? Create an account": the way to the other form. */
export function SwitchPrompt({
  question,
  action,
  onPress,
}: {
  question: string
  action: string
  onPress: () => void
}) {
  return (
    <Text variant="muted" className="text-center">
      {question}{' '}
      <Text
        role="button"
        className="font-bold text-[14px] text-primary"
        onPress={onPress}
        suppressHighlighting
      >
        {action}
      </Text>
    </Text>
  )
}
