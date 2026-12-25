import { BottomTabBarHeightCallbackContext } from 'expo-router/js-tabs'
import { useContext } from 'react'
import { Platform, Pressable, View } from 'react-native'
import type { BottomTabBarProps } from 'expo-router/js-tabs'
import type { IconName } from '@/shared/constants/icon-paths.constant'
import { useKeyboardShown } from '@/lib/use-keyboard-shown'
import { useShadows } from '@/lib/use-shadows'
import { cn } from '@/lib/utils'
import { Icon } from '@/shared/components/Icon'

/** On Android the bar clears the system's own navigation buttons. */
const bottomGap = (inset: number) => (Platform.OS === 'ios' ? 24 : inset + 12)

// The main navigation: a rounded bar floating over the screens, icons only,
// the current tab filled. It reports its height so screens can leave room at
// the end (useBottomSpace), and hides while typing so it never sits on top of
// the keyboard.
export function FloatingTabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
  insets,
  iconFor,
}: BottomTabBarProps & { iconFor: (route: string) => IconName }) {
  const shadows = useShadows()
  const keyboardShown = useKeyboardShown()
  const reportHeight = useContext(BottomTabBarHeightCallbackContext)

  const press = (key: string, focused: boolean) => {
    const event = emitter.emit({
      type: 'tabPress',
      target: key,
      canPreventDefault: true,
    })
    if (!focused && !event.defaultPrevented) navigateToTab(key)
  }

  if (keyboardShown) return null
  return (
    <View
      className="absolute inset-x-0 bottom-0 px-4"
      style={{ paddingBottom: bottomGap(insets.bottom) }}
      pointerEvents="box-none"
      onLayout={(event) => reportHeight?.(event.nativeEvent.layout.height)}
    >
      <View
        role="tablist"
        className="h-[72px] flex-row items-center justify-around rounded-[36px] bg-card"
        style={shadows.floating}
      >
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key]
          const focused = index === state.index
          return (
            <Pressable
              key={route.key}
              role="tab"
              aria-label={options.title}
              aria-selected={focused}
              className={cn(
                'h-[52px] w-[52px] items-center justify-center rounded-full',
                focused ? 'bg-ink' : 'active:bg-muted',
              )}
              onPress={() => press(route.key, focused)}
            >
              <Icon
                name={iconFor(route.name)}
                size={22}
                strokeWidth={1.8}
                tone={focused ? 'ink-foreground' : 'muted-foreground'}
              />
            </Pressable>
          )
        })}
      </View>
    </View>
  )
}
