import { useAuth } from '@budget/ledger/auth/auth-context'
import { useCategories } from '@budget/ledger/categories/use-categories'
import { useHouseholds } from '@budget/ledger/households/use-households'
import { useProfile } from '@budget/ledger/profile/use-profile'
import { router } from 'expo-router'
import { useState } from 'react'
import { View } from 'react-native'
import { Card } from '@/components/ui/card'
import { HouseholdCard } from '@/features/households/components/HouseholdCard'
import { HouseholdSheet } from '@/features/households/components/HouseholdSheet'
import { AppearancePicker } from '@/features/profile/components/AppearancePicker'
import { PersonalPreferences } from '@/features/profile/components/PersonalPreferences'
import { ProfileCard } from '@/features/profile/components/ProfileCard'
import { Fab } from '@/shared/components/Fab'
import { Icon } from '@/shared/components/Icon'
import { IconCircle } from '@/shared/components/IconCircle'
import { ListRow } from '@/shared/components/ListRow'
import { PreferenceRow } from '@/shared/components/PreferenceRow'
import { Screen } from '@/shared/components/Screen'
import { ScreenHeader } from '@/shared/components/ScreenHeader'
import { SectionTitle } from '@/shared/components/SectionTitle'

export default function SettingsScreen() {
  const { session, signOut } = useAuth()
  const { profile } = useProfile()
  const { active } = useHouseholds()
  const { categories } = useCategories()
  const [creating, setCreating] = useState(false)

  return (
    <Screen
      fab={<Fab label="Create a group" onPress={() => setCreating(true)} />}
    >
      <ScreenHeader title="Settings" />
      {profile ? (
        <ProfileCard profile={profile} email={session?.user.email ?? null} />
      ) : null}
      <AppearancePicker />
      {profile && active ? (
        <HouseholdCard
          key={active.id}
          household={active}
          profile={profile}
          onManage={() => router.push('/settings/group')}
        />
      ) : null}
      <View className="gap-2.5">
        <SectionTitle small title="Preferences" />
        <Card className="px-4 py-1">
          {profile ? <PersonalPreferences profile={profile} /> : null}
          <PreferenceRow
            icon="tag"
            label="Categories"
            value={String(categories.length)}
            onPress={() => router.push('/settings/categories')}
          />
        </Card>
      </View>
      <Card className="px-4 py-1">
        <ListRow
          leading={
            <IconCircle className="bg-expense-bg">
              <Icon name="logout" tone="expense" strokeWidth={1.8} />
            </IconCircle>
          }
          title="Sign out"
          titleClassName="font-bold text-expense"
          onPress={() => void signOut()}
        />
      </Card>
      <HouseholdSheet
        open={creating ? 'create' : null}
        onClose={() => setCreating(false)}
      />
    </Screen>
  )
}
