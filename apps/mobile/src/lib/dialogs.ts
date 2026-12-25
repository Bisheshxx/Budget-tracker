import { Alert } from 'react-native'
import { errorMessage } from '@/lib/errors'

// The phone's own dialogs, for the short questions the web asks in a Dialog.

/** Tell the user something failed. */
export function alertError(err: unknown, fallback: string) {
  Alert.alert('Something went wrong', errorMessage(err, fallback))
}

/** Ask before `run`; a failure is shown in a second dialog. */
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
        run().catch((err: unknown) => alertError(err, failure))
      },
    },
  ])
}
