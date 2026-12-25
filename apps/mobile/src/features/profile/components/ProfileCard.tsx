import { useState } from 'react'
import { Pressable, View } from 'react-native'
import type { UserProfile } from '@budget/domain/types/user-profile.type'
import { Card } from '@/components/ui/card'
import { Text } from '@/components/ui/text'
import { ProfileSheet } from '@/features/profile/components/ProfileSheet'
import { initialsOf } from '@/shared/utils/initials.util'

/** Who is signed in; pressing it opens their name and emails. */
export function ProfileCard({
  profile,
  email,
}: {
  profile: UserProfile
  email: string | null
}) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Card>
        <Pressable
          role="button"
          className="flex-row items-center gap-3.5 p-4 active:opacity-70"
          onPress={() => setOpen(true)}
        >
          <View className="h-[52px] w-[52px] items-center justify-center rounded-full bg-ink">
            <Text className="font-extrabold text-ink-foreground">
              {initialsOf(profile.displayName)}
            </Text>
          </View>
          <View className="flex-1 gap-0.5">
            <Text className="font-bold" numberOfLines={1}>
              {profile.displayName}
            </Text>
            <Text variant="caption" numberOfLines={1}>
              {email}
            </Text>
          </View>
        </Pressable>
      </Card>
      <ProfileSheet
        profile={profile}
        open={open}
        onClose={() => setOpen(false)}
      />
    </>
  )
}
