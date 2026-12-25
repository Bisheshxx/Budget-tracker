import { useProfile } from '@budget/ledger/profile/use-profile'
import { useServices } from '@budget/ledger/services-context'
import { useState } from 'react'
import { showError } from '@/lib/notify-error'
import { SwitchRow } from '@/shared/components/SwitchRow'

/** The opt-in Goals email (docs/adr/0015), saved as soon as it is flipped. */
export function GoalEmailSwitch() {
  const { profile: profileService } = useServices()
  const { profile, refresh } = useProfile()
  const [saving, setSaving] = useState(false)

  const change = async (enabled: boolean) => {
    setSaving(true)
    try {
      await profileService.setGoalEmails(enabled)
      await refresh()
    } catch (err) {
      showError(err, 'Could not save that')
    } finally {
      setSaving(false)
    }
  }

  return (
    <SwitchRow
      label="Goal emails"
      description="Email me when I meet a goal."
      value={profile?.goalEmailsEnabled ?? false}
      disabled={saving || !profile}
      onChange={(enabled) => void change(enabled)}
    />
  )
}
