import { View } from 'react-native'
import { Card } from '@/components/ui/card'
import { Bone, Skeleton } from '@/shared/components/Skeleton'

/** A report while it loads: its total, two figures, chart and breakdown. */
export function ReportSkeleton() {
  return (
    <Skeleton gap={20}>
      <View className="gap-2.5">
        <Bone className="w-32" />
        <Bone className="h-10 w-52 rounded-2xl" />
        <Bone className="w-40" />
      </View>
      <View className="flex-row gap-3">
        <Bone className="h-[88px] flex-1 rounded-[22px]" />
        <Bone className="h-[88px] flex-1 rounded-[22px]" />
      </View>
      <Bone className="h-[330px] rounded-[22px]" />
      <Card className="gap-6 p-[18px]">
        <Bone />
        <Bone />
        <Bone />
      </Card>
    </Skeleton>
  )
}
