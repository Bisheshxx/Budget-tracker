import { RefreshControl, ScrollView, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import type { ComponentProps, ReactNode } from 'react'
import { ScreenHeader } from '@/shared/components/ScreenHeader'
import { usePullToRefresh } from '@/shared/hooks/use-pull-to-refresh'

// The frame of an ordinary scrolling screen: safe area, title, pull to
// refresh. Long lists bring their own SectionList / FlatList instead.
export function Screen({
  children,
  ...header
}: ComponentProps<typeof ScreenHeader> & { children: ReactNode }) {
  const refresh = usePullToRefresh()
  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <View className="px-5 pb-2 pt-3">
        <ScreenHeader {...header} />
      </View>
      <ScrollView
        contentContainerClassName="gap-4 px-5 pb-12 pt-2"
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        refreshControl={<RefreshControl {...refresh} />}
      >
        {children}
      </ScrollView>
    </SafeAreaView>
  )
}
