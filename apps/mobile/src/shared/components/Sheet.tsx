import { createContext, useContext, useEffect, useState } from 'react'
import {
  Animated,
  KeyboardAvoidingView,
  Modal,
  PanResponder,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
  useWindowDimensions,
} from 'react-native'
import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { Icon } from '@/shared/components/Icon'
import { ToastHost } from '@/shared/components/ToastHost'

/** How far down a sheet must be dragged to close. */
const CLOSE_DISTANCE = 110
/** Drags shorter than this are taps or the start of a scroll. */
const DRAG_START = 8
const SLIDE_MS = 250

const CloseContext = createContext<() => void>(() => {})

/** Slide the sheet this is used in away; its `onClose` runs once it is gone. */
export function useCloseSheet() {
  return useContext(CloseContext)
}

// The design's bottom sheet: over a dimmed screen, as tall as its content (90%
// of the screen at most), closed by a tap outside, a swipe down, the back
// button or its own content (useCloseSheet). Never open one from another:
// swap the content of the one that is open, or ask with lib/dialogs.
export function Sheet({
  open,
  label,
  onClose,
  children,
}: {
  open: boolean
  /** What the sheet is for, for screen readers. */
  label: string
  onClose: () => void
  children: ReactNode
}) {
  if (!open) return null
  return (
    <OpenSheet label={label} onClose={onClose}>
      {children}
    </OpenSheet>
  )
}

function OpenSheet({
  label,
  onClose,
  children,
}: {
  label: string
  onClose: () => void
  children: ReactNode
}) {
  const { height } = useWindowDimensions()
  const { offset, close, panHandlers } = useSheetMotion(height, onClose)

  return (
    <Modal
      visible
      transparent
      statusBarTranslucent
      navigationBarTranslucent
      animationType="none"
      onRequestClose={close}
    >
      <CloseContext.Provider value={close}>
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            {
              opacity: offset.interpolate({
                inputRange: [0, height],
                outputRange: [1, 0],
              }),
            },
          ]}
        >
          <Pressable
            className="flex-1 bg-scrim"
            aria-label="Close"
            role="button"
            onPress={close}
          />
        </Animated.View>
        <KeyboardAvoidingView
          behavior="padding"
          className="flex-1 justify-end"
          pointerEvents="box-none"
        >
          <Animated.View
            role="dialog"
            aria-label={label}
            aria-modal
            style={{
              maxHeight: '90%',
              transform: [{ translateY: offset }],
            }}
            {...panHandlers}
          >
            <SheetBody onPullDown={close}>{children}</SheetBody>
          </Animated.View>
        </KeyboardAvoidingView>
        <ToastHost overSheet />
      </CloseContext.Provider>
    </Modal>
  )
}

/** The panel itself. It scrolls only when its content doesn't fit. */
function SheetBody({
  onPullDown,
  children,
}: {
  onPullDown: () => void
  children: ReactNode
}) {
  const [room, setRoom] = useState(0)
  const [content, setContent] = useState(0)
  return (
    <View className="shrink rounded-t-[28px] bg-card">
      <View className="items-center pb-4 pt-2.5">
        <View className="h-[5px] w-10 rounded-full bg-border" />
      </View>
      <ScrollView
        className="shrink grow-0"
        contentContainerStyle={{
          gap: 16,
          paddingHorizontal: 20,
          paddingBottom: 34,
        }}
        keyboardShouldPersistTaps="handled"
        scrollEnabled={content > room + 1}
        onLayout={(event) => setRoom(event.nativeEvent.layout.height)}
        onContentSizeChange={(_width, size) => setContent(size)}
        // A sheet that scrolls keeps its drags to itself; pulling it past its
        // top closes it all the same.
        onScrollEndDrag={(event) => {
          if (event.nativeEvent.contentOffset.y < -CLOSE_DISTANCE / 2) {
            onPullDown()
          }
        }}
      >
        {children}
      </ScrollView>
    </View>
  )
}

/** The slide in and out, and following a finger that drags the sheet down. */
function useSheetMotion(height: number, onClose: () => void) {
  const [offset] = useState(() => new Animated.Value(height))

  const slideTo = (toValue: number, done?: () => void) =>
    Animated.timing(offset, {
      toValue,
      duration: SLIDE_MS,
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) done?.()
    })
  const close = () => slideTo(height, onClose)

  useEffect(() => {
    slideTo(0)
    // Once, when it opens.
  }, [])

  const { panHandlers } = PanResponder.create({
    onMoveShouldSetPanResponder: (_event, { dx, dy }) =>
      dy > DRAG_START && dy > Math.abs(dx),
    onPanResponderMove: (_event, { dy }) => offset.setValue(Math.max(0, dy)),
    onPanResponderRelease: (_event, { dy }) => {
      if (dy >= CLOSE_DISTANCE) close()
      else slideTo(0)
    },
    onPanResponderTerminate: () => slideTo(0),
  })

  return { offset, close, panHandlers }
}

/** A sheet's title, with the round close button most sheets have. */
export function SheetHeader({
  title,
  description,
  closable = true,
}: {
  title: string
  description?: string
  closable?: boolean
}) {
  const close = useCloseSheet()
  return (
    <View className="gap-2.5">
      <View className="flex-row items-center justify-between gap-3">
        <Text variant="h2" className="shrink">
          {title}
        </Text>
        {closable ? (
          <Button variant="roundFlat" aria-label="Close" onPress={close}>
            <Icon name="close" size={18} />
          </Button>
        ) : null}
      </View>
      {description ? <Text variant="muted">{description}</Text> : null}
    </View>
  )
}
