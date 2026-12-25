import { useHouseholds } from '@budget/ledger/households/use-households'
import { useState } from 'react'
import { View } from 'react-native'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { HouseholdSheet } from '@/features/households/components/HouseholdSheet'
import { Icon } from '@/shared/components/Icon'

/** Which ledger the screen shows; pressing it offers the others. */
export function HouseholdPill() {
  const { active } = useHouseholds()
  const [open, setOpen] = useState(false)
  if (!active) return null
  return (
    <>
      <Button
        variant="pill"
        className="max-w-[190px] shrink"
        aria-label={`Switch household, current: ${active.name}`}
        onPress={() => setOpen(true)}
      >
        <View className="h-2 w-2 rounded-full bg-primary" />
        <Text className="shrink" numberOfLines={1}>
          {active.name}
        </Text>
        <Icon name="chevron-down" size={16} />
      </Button>
      <HouseholdSheet
        open={open ? 'list' : null}
        onClose={() => setOpen(false)}
      />
    </>
  )
}
