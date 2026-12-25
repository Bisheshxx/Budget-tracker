import { useQueryClient } from '@tanstack/react-query'
import { View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Text } from '@/components/ui/text'
import { Icon } from '@/shared/components/Icon'
import { IconCircle } from '@/shared/components/IconCircle'

/** What a screen shows when it can't show what it is for. */
function SomethingWentWrong({ onRetry }: { onRetry: () => void }) {
  return (
    <View role="alert" className="items-center gap-2.5 px-6 py-8">
      <IconCircle className="h-14 w-14 bg-expense-bg">
        <Icon name="alert" size={26} tone="expense" />
      </IconCircle>
      <Text variant="h2" className="mt-1 text-center">
        Something went wrong
      </Text>
      <Text variant="muted" className="text-center">
        It's not you, it's us. Please try again in a moment.
      </Text>
      <Button className="mt-2" onPress={onRetry}>
        <Text>Try again</Text>
      </Button>
    </View>
  )
}

/** In place of content that didn't load; trying again refetches what failed. */
export function LoadError() {
  const queryClient = useQueryClient()
  return (
    <Card>
      <SomethingWentWrong
        onRetry={() =>
          void queryClient.refetchQueries({
            type: 'active',
            predicate: (query) => query.state.status === 'error',
          })
        }
      />
    </Card>
  )
}

/** The whole screen, for when nothing at all can be shown. */
export function ErrorScreen({
  onRetry,
  children,
}: {
  onRetry: () => void
  /** Another way out, under the button. */
  children?: ReactNode
}) {
  return (
    <SafeAreaView className="flex-1 justify-center bg-background">
      <SomethingWentWrong onRetry={onRetry} />
      {children}
    </SafeAreaView>
  )
}
