import { useEffect, useState } from 'react'
import { Animated, View } from 'react-native'
import type { ReactNode } from 'react'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'

const PULSE_MS = 700
const FADED = 0.45

/** Grey shapes where content is about to be, breathing while it loads. */
export function Skeleton({
  gap = 12,
  children,
}: {
  gap?: number
  children: ReactNode
}) {
  const [opacity] = useState(() => new Animated.Value(1))
  useEffect(() => {
    const fadeTo = (toValue: number) =>
      Animated.timing(opacity, {
        toValue,
        duration: PULSE_MS,
        useNativeDriver: true,
      })
    const pulse = Animated.loop(Animated.sequence([fadeTo(FADED), fadeTo(1)]))
    pulse.start()
    return () => pulse.stop()
  }, [opacity])

  return (
    <Animated.View
      accessible
      role="progressbar"
      aria-label="Loading"
      aria-busy
      style={{ gap, opacity }}
    >
      {children}
    </Animated.View>
  )
}

/** One grey shape; its class gives the size. */
export function Bone({ className }: { className?: string }) {
  return <View className={cn('h-3.5 rounded-lg bg-track', className)} />
}

/** A card of list rows: a circle, two lines, and an amount. */
export function RowBones({ count }: { count: number }) {
  return (
    <Card className="px-4 py-1">
      {Array.from({ length: count }, (_, i) => (
        <View key={i} className="flex-row items-center gap-3.5 py-2.5">
          <Bone className="h-11 w-11 rounded-full" />
          <View className="flex-1 gap-2">
            <Bone className="w-3/5" />
            <Bone className="h-3 w-2/5" />
          </View>
          <Bone className="w-16" />
        </View>
      ))}
    </Card>
  )
}

/** A list that is loading. */
export function SkeletonRows({ count = 3 }: { count?: number }) {
  return (
    <Skeleton>
      <RowBones count={count} />
    </Skeleton>
  )
}

/** The app itself before it knows who is using it, shaped like Home. */
export function SkeletonHome() {
  return (
    <View className="flex-1 bg-background px-5 pt-[70px]">
      <Skeleton gap={18}>
        <View className="flex-row items-start justify-between">
          <View className="gap-2.5">
            <Bone className="w-24" />
            <Bone className="h-7 w-36" />
          </View>
          <Bone className="h-11 w-28 rounded-full" />
        </View>
        <HeroBones />
        <Bone className="h-[74px] rounded-[22px]" />
        <RowBones count={3} />
        <RowBones count={3} />
      </Skeleton>
    </View>
  )
}

/** The big figure on Home, with its two pills. */
export function HeroBones() {
  return (
    <View className="items-center gap-3 py-1">
      <Bone className="w-28" />
      <Bone className="h-12 w-60 rounded-2xl" />
      <Bone className="w-40" />
      <View className="mt-1 flex-row gap-2">
        <Bone className="h-8 w-28 rounded-full" />
        <Bone className="h-8 w-28 rounded-full" />
      </View>
    </View>
  )
}
