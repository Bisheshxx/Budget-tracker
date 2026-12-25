import { Alert } from 'react-native'
import { showError } from '@/lib/notify-error'

// The phone's own dialogs, for the short questions the web asks in a Dialog.

/** Ask before `run`; a failure is shown as a notification. */
export function confirmAction({
  title,
  description,
  confirm,
  destructive = true,
  failure,
  run,
}: {
  title: string
  description?: string
  confirm: string
  destructive?: boolean
  /** Shown when `run` fails without a message of its own. */
  failure: string
  run: () => Promise<unknown>
}) {
  Alert.alert(title, description, [
    { text: 'Cancel', style: 'cancel' },
    {
      text: confirm,
      style: destructive ? 'destructive' : 'default',
      onPress: () => {
        run().catch((err: unknown) => showError(err, failure))
      },
    },
  ])
}
