import { useState } from 'react'
import { MoreHorizontal } from 'lucide-react'
import { toast } from 'sonner'
import {
  useHouseholdMembers,
  useMembershipMutations,
} from '@budget/ledger/households/use-household-members'
import {
  memberActionCopy,
  memberName,
} from '@budget/ledger/households/member-action.util'
import type { MemberAction } from '@budget/ledger/households/member-action.util'
import type { Household } from '@budget/domain/types/household.type'
import { notifyError } from '#/lib/errors'
import { Dialog } from '#/shared/components/Dialog'
import { UserAvatar } from '#/shared/components/UserAvatar'
import { useDialog } from '#/shared/hooks/use-dialog'
import { DIALOG } from '#/shared/stores/ui-store'
import { Badge } from '#/components/ui/badge'
import { Button } from '#/components/ui/button'
import { Skeleton } from '#/components/ui/skeleton'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '#/components/ui/dropdown-menu'

// Who is in the group. The Admin can remove people or hand the role over;
// anyone can leave. Every change is confirmed first.
export function HouseholdMembers({
  household,
  profileId,
}: {
  household: Household
  profileId: string
}) {
  const members = useHouseholdMembers(household.id)
  const { remove, transferAdmin, leave } = useMembershipMutations(household.id)
  const confirm = useDialog(DIALOG.confirmHouseholdMemberAction)
  const [action, setAction] = useState<MemberAction | null>(null)

  const isAdmin = household.role === 'admin'
  const list = members.data ?? []
  const isLastMember = list.length <= 1
  const busy = remove.isPending || transferAdmin.isPending || leave.isPending

  function ask(next: MemberAction) {
    setAction(next)
    confirm.open()
  }

  async function run() {
    if (!action) return
    try {
      if (action.kind === 'remove') {
        await remove.mutateAsync(action.member.profileId)
        toast.success(`${memberName(action.member)} removed`)
      } else if (action.kind === 'transfer') {
        await transferAdmin.mutateAsync(action.member.profileId)
        toast.success(`${memberName(action.member)} is now the admin`)
      } else {
        await leave.mutateAsync(isLastMember)
        toast.success(
          isLastMember
            ? `${household.name} deleted`
            : `You left ${household.name}`,
        )
      }
      confirm.close()
    } catch (err) {
      notifyError(err, 'Could not update the group')
    }
  }

  const copy = action ? memberActionCopy(action, household, isLastMember) : null

  return (
    <div className="flex flex-col gap-4">
      {members.isLoading ? (
        <div className="flex flex-col gap-3" aria-busy="true">
          <Skeleton className="h-9 w-full" />
          <Skeleton className="h-9 w-full" />
        </div>
      ) : members.isError ? (
        <p className="text-sm text-destructive">Could not load the members.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {list.map((member) => {
            const isMe = member.profileId === profileId
            return (
              <li key={member.profileId} className="flex items-center gap-3">
                <UserAvatar
                  name={member.displayName}
                  imageUrl={member.avatarUrl}
                  size="sm"
                />
                <span className="min-w-0 flex-1 truncate text-sm">
                  {memberName(member)}
                  {isMe && (
                    <span className="text-muted-foreground"> (you)</span>
                  )}
                </span>
                {member.role === 'admin' ? (
                  <Badge variant="secondary">Admin</Badge>
                ) : (
                  <Badge variant="outline">Contributor</Badge>
                )}
                {isAdmin && !isMe && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`Actions for ${memberName(member)}`}
                      >
                        <MoreHorizontal />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onSelect={() => ask({ kind: 'transfer', member })}
                      >
                        Make admin
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        variant="destructive"
                        onSelect={() => ask({ kind: 'remove', member })}
                      >
                        Remove from group
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </li>
            )
          })}
        </ul>
      )}

      <Button
        variant="outline"
        className="self-start"
        disabled={members.isLoading || members.isError}
        onClick={() => ask({ kind: 'leave' })}
      >
        Leave group
      </Button>

      <Dialog
        name={DIALOG.confirmHouseholdMemberAction}
        title={copy?.title}
        description={copy?.description}
      >
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={confirm.close} disabled={busy}>
            Cancel
          </Button>
          <Button
            variant={action?.kind === 'transfer' ? 'default' : 'destructive'}
            onClick={run}
            disabled={busy}
          >
            {busy ? 'Working…' : copy?.confirm}
          </Button>
        </div>
      </Dialog>
    </div>
  )
}
