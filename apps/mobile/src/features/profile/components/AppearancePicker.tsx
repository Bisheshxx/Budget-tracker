import { useServices } from '@budget/ledger/services-context'
import { useColorScheme } from 'nativewind'
import { useSyncExternalStore } from 'react'
import { View } from 'react-native'
import type { Appearance } from '@/lib/appearance-preference'
import { Text } from '@/components/ui/text'
import { setAppearance } from '@/lib/appearance'
import { APPEARANCE_KEY, parseAppearance } from '@/lib/appearance-preference'
import { SectionTitle } from '@/shared/components/SectionTitle'
import { Segmented } from '@/shared/components/Segmented'

const OPTIONS: { value: Appearance; label: string }[] = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'System' },
]

export function AppearancePicker() {
  const { preferences } = useServices()
  const { colorScheme = 'light' } = useColorScheme()
  const stored = useSyncExternalStore(preferences.subscribe, () =>
    preferences.get(APPEARANCE_KEY),
  )
  const appearance = parseAppearance(stored)
  return (
    <View className="gap-2.5">
      <SectionTitle small title="Appearance" />
      <Segmented
        label="Appearance"
        options={OPTIONS}
        value={appearance}
        onChange={(next) => setAppearance(preferences, next)}
      />
      <Text variant="caption">
        {appearance === 'system'
          ? `Following your phone: ${colorScheme} right now.`
          : `Always ${appearance}.`}
      </Text>
    </View>
  )
}
