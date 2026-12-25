import { useHouseholdMembers } from '@budget/ledger/households/use-household-members'
import { useHouseholds } from '@budget/ledger/households/use-households'
import { View } from 'react-native'
import type { Household } from '@budget/domain/types/household.type'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { switcherLine } from '@/features/households/utils/household-text.util'
import { showToast } from '@/lib/toast-store'
import { Icon } from '@/shared/components/Icon'
import { IconCircle } from '@/shared/components/IconCircle'
import { SelectRow } from '@/shared/components/SelectRow'
import { SheetHeader, useCloseSheet } from '@/shared/components/Sheet'

/** Which ledger the app shows; the choice is remembered on this device. */
export function HouseholdList({
  onCreate,
  onJoin,
}: {
  onCreate: () => void
  onJoin: () => void
}) {
  const { households, active, setActive } = useHouseholds()
  const close = useCloseSheet()

  const pick = (household: Household) => {
    setActive(household.id)
    showToast(`Viewing ${household.name}`)
    close()
  }

  return (
    <>
      <SheetHeader title="View household" closable={false} />
      <View className="gap-2.5" role="radiogroup" aria-label="Household">
        {households.map((household) => (
          <HouseholdOption
            key={household.id}
            household={household}
            selected={household.id === active?.id}
            onPress={() => pick(household)}
          />
        ))}
      </View>
      <Button variant="outline" onPress={onCreate}>
        <Text>Create a group</Text>
      </Button>
      <Button variant="link" className="-mt-2" onPress={onJoin}>
        <Text>Join with a link</Text>
      </Button>
    </>
  )
}

function HouseholdOption({
  household,
  selected,
  onPress,
}: {
  household: Household
  selected: boolean
  onPress: () => void
}) {
  const members = useHouseholdMembers(household.id)
  return (
    <SelectRow
      leading={
        <IconCircle className="bg-card">
          <Icon
            name={household.isPersonal ? 'user' : 'users'}
            strokeWidth={1.8}
          />
        </IconCircle>
      }
      title={household.name}
      subtitle={switcherLine(household, members.data?.length)}
      selected={selected}
      onPress={onPress}
    />
  )
}
