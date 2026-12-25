import { useSyncExternalStore } from 'react'
import { Pressable, View } from 'react-native'
import { Text } from '@/components/ui/text'
import { cn } from '@/lib/utils'
import { Icon } from '@/shared/components/Icon'
import type { Toast } from '@/lib/toast-store'
import { getToast, hideToast, subscribeToToast } from '@/lib/toast-store'

/**
 * Draws the current toast. The app has one, and so does every open Sheet,
 * because a sheet is a window over the app's own. The app's sits above the
 * floating button; a sheet's is at the top, off its form (`overSheet`).
 */
export function ToastHost({ overSheet = false }: { overSheet?: boolean }) {
  const toast = useSyncExternalStore(subscribeToToast, getToast)
  if (!toast) return null

  return (
    <View
      className={cn(
        'absolute inset-x-5',
        overSheet ? 'top-16' : 'bottom-[182px]',
      )}
      pointerEvents="box-none"
    >
      {toast.isError ? <ErrorToast {...toast} /> : <InfoToast {...toast} />}
    </View>
  )
}

const BOX = 'min-h-12 flex-row items-center gap-2.5 rounded-2xl pl-[18px] pr-2'
const WORDS = 'flex-1 py-2 font-semibold text-[14px]'

function ErrorToast({ text }: Toast) {
  return (
    <View role="alert" aria-live="polite" className={cn(BOX, 'bg-expense-bg')}>
      <Icon name="alert" tone="expense" />
      <Text className={cn(WORDS, 'text-expense')}>{text}</Text>
    </View>
  )
}

function InfoToast({ text, undo }: Toast) {
  return (
    <View role="status" aria-live="polite" className={cn(BOX, 'bg-ink')}>
      <Text className={cn(WORDS, 'text-ink-foreground')}>{text}</Text>
      {undo ? (
        <Pressable
          role="button"
          className="h-9 justify-center px-3 active:opacity-70"
          onPress={() => {
            hideToast()
            undo()
          }}
        >
          <Text className="font-extrabold text-[14px] text-ink-foreground underline">
            Undo
          </Text>
        </Pressable>
      ) : null}
    </View>
  )
}
