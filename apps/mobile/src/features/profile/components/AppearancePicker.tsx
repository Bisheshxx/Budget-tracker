import { useServices } from '@budget/ledger/services-context'
import { useSyncExternalStore } from 'react'
import { View } from 'react-native'
import type { Appearance } from '@/lib/appearance-preference'
import { Text } from '@/components/ui/text'
import { setAppearance } from '@/lib/appearance'
import { APPEARANCE_KEY, parseAppearance } from '@/lib/appearance-preference'
import { Segmented } from '@/shared/components/Segmented'

const OPTIONS: { value: Appearance; label: string }[] = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
]

export function AppearancePicker() {
  const { preferences } = useServices()
  const stored = useSyncExternalStore(preferences.subscribe, () =>
    preferences.get(APPEARANCE_KEY),
  )
  return (
    <View className="gap-3">
      <Text className="text-sm font-medium">Appearance</Text>
      <Segmented
        options={OPTIONS}
        value={parseAppearance(stored)}
        onChange={(appearance) => setAppearance(preferences, appearance)}
      />
    </View>
  )
}
