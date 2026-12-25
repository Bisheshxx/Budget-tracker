import { useAuth } from '@budget/ledger/auth/auth-context'
import { resolveDisplayName } from '@budget/ledger/profile/profile.schema'
import { useProfile } from '@budget/ledger/profile/use-profile'
import { useServices } from '@budget/ledger/services-context'
import { useState } from 'react'
import { View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import type { CurrencyCode } from '@/shared/constants/currency.constant'
import { Button } from '@/components/ui/button'
import { Text } from '@/components/ui/text'
import { errorMessage } from '@/lib/errors'
import { readSignUpName } from '@/lib/sign-up-name'
import { showToast } from '@/lib/toast-store'
import { CurrencyList } from '@/shared/components/CurrencyList'
import { DayGrid } from '@/shared/components/DayGrid'
import { FormError } from '@/shared/components/FormError'
import { KeyboardScroll } from '@/shared/components/KeyboardScroll'
import { PeriodRunCard } from '@/shared/components/PeriodRunCard'
import { ProgressBar } from '@/shared/components/ProgressBar'

const STEPS = {
  1: {
    title: 'Which currency do you use?',
    blurb:
      'Every amount in your Personal household is shown in it. You can change it later.',
  },
  2: {
    title: 'When does your month start?',
    blurb:
      'Your Period is the stretch you budget for. Most people start it on payday.',
  },
} as const

// First run: the currency, then the day the Period starts. The name comes
// from signing up. Finishing refreshes the profile, and the signed-in layout
// moves on to the tabs.
export function Onboarding() {
  const { signOut } = useAuth()
  const [step, setStep] = useState<1 | 2>(1)
  const [currency, setCurrency] = useState<CurrencyCode>('USD')
  const [startDay, setStartDay] = useState(1)
  const { finish, saving, error } = useFinish()

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top']}>
      <KeyboardScroll
        // A new step starts at its top.
        key={step}
        contentContainerStyle={{
          flexGrow: 1,
          gap: 22,
          paddingHorizontal: 24,
          paddingTop: 20,
          paddingBottom: 40,
        }}
      >
        <View className="gap-1.5">
          <View className="flex-row justify-between gap-3">
            <Text variant="label" className="font-bold">
              Step {step} of 2
            </Text>
            <Text
              role="button"
              variant="label"
              onPress={() => void signOut()}
              suppressHighlighting
            >
              Sign out
            </Text>
          </View>
          <Text variant="h1" className="text-[30px]">
            {STEPS[step].title}
          </Text>
          <Text className="text-muted-foreground">{STEPS[step].blurb}</Text>
        </View>
        <ProgressBar value={step / 2} />
        {step === 1 ? (
          <CurrencyList value={currency} onChange={setCurrency} />
        ) : (
          <View className="gap-3.5">
            <PeriodRunCard startDay={startDay} />
            <DayGrid value={startDay} onChange={setStartDay} />
            <Text variant="caption">
              Pick the day your pay usually lands. Days 29–31 aren't offered so
              every month has one.
            </Text>
          </View>
        )}
        <FormError message={error} />
        <View className="mt-auto flex-row gap-2.5">
          {step === 2 ? (
            <Button variant="outline" onPress={() => setStep(1)}>
              <Text>Back</Text>
            </Button>
          ) : null}
          <Button
            className="flex-1"
            disabled={saving}
            onPress={() =>
              step === 1 ? setStep(2) : void finish(currency, startDay)
            }
          >
            <Text>
              {step === 1 ? 'Continue' : saving ? 'Saving…' : 'Start budgeting'}
            </Text>
          </Button>
        </View>
      </KeyboardScroll>
    </SafeAreaView>
  )
}

function useFinish() {
  const { profile: profileService, preferences } = useServices()
  const { session } = useAuth()
  const { profile, refresh } = useProfile()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const finish = async (currency: CurrencyCode, startDay: number) => {
    const email = session?.user.email ?? null
    const displayName = resolveDisplayName(
      // Typed when signing up, or Google's.
      readSignUpName(preferences, email) ?? profile?.displayName ?? undefined,
      email,
    )
    setSaving(true)
    setError(null)
    try {
      await profileService.completeOnboarding({
        currency,
        budgetPeriodStartDay: startDay,
        displayName,
      })
      await refresh()
      showToast(`You're all set, ${displayName.split(' ')[0]}`)
    } catch (err) {
      setError(errorMessage(err, 'Could not save your setup'))
      setSaving(false)
    }
  }
  return { finish, saving, error }
}
