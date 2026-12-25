import { useSyncExternalStore } from 'react'
import { Pressable, View } from 'react-native'
import { Text } from '@/components/ui/text'
import { getToast, hideToast, subscribeToToast } from '@/lib/toast-store'

/**
 * Draws the current toast. The app has one, and so does every open Sheet,
 * because a sheet is a window over the app's own.
 */
export function ToastHost() {
  const toast = useSyncExternalStore(subscribeToToast, getToast)
  if (!toast) return null

  const undo = () => {
    hideToast()
    toast.undo?.()
  }
  return (
    <View
      className="absolute inset-x-5 bottom-[110px]"
      pointerEvents="box-none"
    >
      <View
        role="status"
        aria-live="polite"
        className="min-h-12 flex-row items-center justify-between gap-2.5 rounded-2xl bg-ink pl-[18px] pr-2"
      >
        <Text className="shrink py-2 font-semibold text-[14px] text-ink-foreground">
          {toast.text}
        </Text>
        {toast.undo ? (
          <Pressable
            role="button"
            className="h-9 justify-center px-3 active:opacity-70"
            onPress={undo}
          >
            <Text className="font-extrabold text-[14px] text-ink-foreground underline">
              Undo
            </Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  )
}
