import { num } from '../api/api-wire'
import { unwrap, unwrapVoid } from '../api/api-error'
import type { ApiClient } from '../api/api-client'
import type { components } from '../api/schema'
import type { IHouseholdRepository } from './IHouseholdRepository'
import type {
  Household,
  HouseholdRole,
  NewHousehold,
} from '@budget/domain/types/household.type'
import type {
  CreatedInvite,
  HouseholdMember,
  HouseholdSettings,
  InvitePreview,
  PendingInvite,
} from '@budget/domain/types/household-member.type'

type HouseholdResponse = components['schemas']['HouseholdResponse']
type MemberResponse = components['schemas']['HouseholdMemberResponse']

// The API sends "admin" or "contributor"; anything else is the safer role.
function toRole(role: string): HouseholdRole {
  return role === 'admin' ? 'admin' : 'contributor'
}

function toHousehold(row: HouseholdResponse): Household {
  return {
    id: row.id,
    name: row.name,
    isPersonal: row.isPersonal,
    currency: row.currency,
    periodStartDay: num(row.periodStartDay),
    timeZone: row.timeZone,
    role: toRole(row.role),
    permissions: { ...row.permissions },
  }
}

function toMember(row: MemberResponse): HouseholdMember {
  return {
    profileId: row.profileId,
    displayName: row.displayName,
    avatarUrl: row.avatarUrl,
    role: toRole(row.role),
    joinedAt: row.joinedAt,
    leftAt: row.leftAt,
  }
}

// IHouseholdRepository against the .NET API (ADR 0012, 0013). Membership and
// roles are checked by the API; a household you aren't in gives `forbidden`.
export class ApiHouseholdRepository implements IHouseholdRepository {
  constructor(private readonly client: ApiClient) {}

  async listMine(): Promise<Household[]> {
    const rows = await unwrap(this.client.GET('/v1/households'))
    return rows.map(toHousehold)
  }

  async create(input: NewHousehold): Promise<string> {
    const created = await unwrap(
      this.client.POST('/v1/households', {
        body: input,
        ...this.client.idempotent(),
      }),
    )
    return created.id
  }

  async updateSettings(
    householdId: string,
    settings: HouseholdSettings,
  ): Promise<void> {
    await unwrapVoid(
      this.client.PUT('/v1/households/{householdId}/settings', {
        params: { path: { householdId } },
        body: settings,
      }),
    )
  }

  async listPeople(householdId: string): Promise<HouseholdMember[]> {
    const rows = await unwrap(
      this.client.GET('/v1/households/{householdId}/people', {
        params: { path: { householdId } },
      }),
    )
    return rows.map(toMember)
  }

  async removeMember(householdId: string, profileId: string): Promise<void> {
    await unwrapVoid(
      this.client.DELETE('/v1/households/{householdId}/members/{profileId}', {
        params: { path: { householdId, profileId } },
      }),
    )
  }

  async transferAdmin(householdId: string, profileId: string): Promise<void> {
    await unwrapVoid(
      this.client.POST('/v1/households/{householdId}/admin-transfer', {
        params: { path: { householdId } },
        body: { profileId },
      }),
    )
  }

  async leave(householdId: string, deleteIfLast: boolean): Promise<void> {
    await unwrapVoid(
      this.client.POST('/v1/households/{householdId}/leave', {
        params: { path: { householdId } },
        body: { deleteIfLast },
      }),
    )
  }

  async listPendingInvites(householdId: string): Promise<PendingInvite[]> {
    const rows = await unwrap(
      this.client.GET('/v1/households/{householdId}/invites', {
        params: { path: { householdId } },
      }),
    )
    return rows.map(({ id, createdAt, expiresAt }) => ({
      id,
      createdAt,
      expiresAt,
    }))
  }

  async createInvite(householdId: string): Promise<CreatedInvite> {
    const { id, token, expiresAt } = await unwrap(
      this.client.POST('/v1/households/{householdId}/invites', {
        params: { path: { householdId } },
        ...this.client.idempotent(),
      }),
    )
    return { id, token, expiresAt }
  }

  async revokeInvite(inviteId: string): Promise<void> {
    await unwrapVoid(
      this.client.DELETE('/v1/invites/{inviteId}', {
        params: { path: { inviteId } },
      }),
    )
  }

  // The token travels in the body, so the secret never lands in a URL.
  async previewInvite(token: string): Promise<InvitePreview> {
    const { householdId, householdName, invitedBy, expiresAt } = await unwrap(
      this.client.POST('/v1/invites/preview', { body: { token } }),
    )
    return { householdId, householdName, invitedBy, expiresAt }
  }

  async acceptInvite(token: string): Promise<string> {
    const accepted = await unwrap(
      this.client.POST('/v1/invites/accept', { body: { token } }),
    )
    return accepted.householdId
  }
}
