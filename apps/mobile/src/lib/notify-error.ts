import { errorMessage, isUnexpected, unexpectedMessage } from '@/lib/errors'
import { showErrorToast } from '@/lib/toast-store'

/** Tell the user that something they did failed. */
export function showError(err: unknown, fallback: string) {
  showErrorToast(errorMessage(err, fallback))
}

/**
 * The net under every query and mutation (lib/query-client): notify the user
 * of a failure they could not have expected. The API's refusals are left to
 * the screen that asked, which knows what they are about.
 */
export function notifyUnexpected(err: unknown) {
  if (isUnexpected(err)) showErrorToast(unexpectedMessage(err))
}
