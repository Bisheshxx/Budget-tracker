import { useServices } from '@budget/ledger/services-context'
import { useState } from 'react'
import { useProfile } from '@budget/ledger/profile/use-profile'
import { Label } from '#/components/ui/label'
import { Switch } from '#/components/ui/switch'
import type { UserProfile } from '@budget/domain/types/user-profile.type'

// The opt-in Goals email (docs/adr/0015): when on, the server emails once per
// met goal, about an hour after its window ends. Saved as soon as it is
// flipped; off by default.
export function GoalEmailSwitch({ profile }: { profile: UserProfile }) {
  const { profile: profileService } = useServices()
  const { refresh } = useProfile()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function change(enabled: boolean) {
    setSaving(true)
    setError(null)
    try {
      await profileService.setGoalEmails(enabled)
      await refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save that.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-4">
        <Label htmlFor="goal-emails">Email me when I meet a goal</Label>
        <Switch
          id="goal-emails"
          checked={profile.goalEmailsEnabled}
          disabled={saving}
          onCheckedChange={(checked) => void change(checked)}
        />
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  )
}
