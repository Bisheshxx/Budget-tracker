import { memberName } from '@budget/ledger/households/member-action.util'
import type { HouseholdMember } from '@budget/domain/types/household-member.type'
import { Text } from '@/components/ui/text'
import { roleLabel } from '@/features/households/utils/household-text.util'
import { IconCircle } from '@/shared/components/IconCircle'
import { ListRow } from '@/shared/components/ListRow'
import { initialsOf } from '@/shared/utils/initials.util'

/** Someone in a Household, with what they are in it. */
export function MemberRow({
  member,
  isMe,
  role = roleLabel(member.role),
  onPress,
}: {
  member: Pick<HouseholdMember, 'displayName' | 'role'>
  isMe: boolean
  role?: string
  onPress?: () => void
}) {
  const name = memberName(member)
  return (
    <ListRow
      leading={
        <IconCircle>
          <Text className="font-extrabold text-[13px]">{initialsOf(name)}</Text>
        </IconCircle>
      }
      title={isMe ? `${name} (you)` : name}
      trailing={
        <Text variant="caption" className="font-bold">
          {role}
        </Text>
      }
      onPress={onPress}
    />
  )
}
