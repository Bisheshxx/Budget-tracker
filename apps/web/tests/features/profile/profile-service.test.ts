import { describe, expect, it, vi } from 'vitest'
import { ProfileService } from '#/features/profile/profile-service.ts'
import type {
  ProfileUpdate,
  UserProfile,
} from '@budget/domain/types/user-profile.type'
import type { IProfileRepository } from '@budget/api/profile/IProfileRepository'
import type { OnboardingInput } from '#/features/profile/schema.ts'

const blankProfile: UserProfile = {
  id: 'profile-1',
  authUserId: 'auth-1',
  displayName: null,
  email: null,
  avatarUrl: null,
  currency: 'USD',
  budgetPeriodStartDay: 1,
  monthlyBudgetTargetCents: 0,
  onboardingCompletedAt: null,
  goalEmailsEnabled: false,
}

// Minimal in-memory fake — the whole point of ADR 0001's repository pattern.
// `update` echoes the patch back over the blank profile so we can assert what
// the service decided to persist.
function makeFakeRepo(overrides: Partial<IProfileRepository> = {}) {
  return {
    getMine: vi.fn(async () => blankProfile),
    update: vi.fn(async (patch: ProfileUpdate) => ({
      ...blankProfile,
      ...patch,
    })),
    ...overrides,
  } satisfies IProfileRepository
}

const requiredOnly: OnboardingInput = {
  currency: 'USD',
  budgetPeriodStartDay: 15,
  displayName: 'Alex',
}

describe('ProfileService', () => {
  describe('isOnboarded', () => {
    it('is false for a null profile or an un-stamped onboarding marker', () => {
      const service = new ProfileService(makeFakeRepo())
      expect(service.isOnboarded(null)).toBe(false)
      expect(service.isOnboarded(blankProfile)).toBe(false)
    })

    it('is true once onboarding_completed_at is stamped (display name irrelevant)', () => {
      const service = new ProfileService(makeFakeRepo())
      expect(
        service.isOnboarded({
          ...blankProfile,
          onboardingCompletedAt: '2026-06-13T12:00:00.000Z',
        }),
      ).toBe(true)
    })
  })

  describe('completeOnboarding', () => {
    it('persists the required fields and marks the user onboarded', async () => {
      const repo = makeFakeRepo()
      const service = new ProfileService(repo)

      const saved = await service.completeOnboarding(requiredOnly)

      expect(repo.update).toHaveBeenCalledWith({
        displayName: 'Alex',
        currency: 'USD',
        budgetPeriodStartDay: 15,
        monthlyBudgetTargetCents: 0,
        onboardingCompletedAt: expect.any(String),
      })
      expect(service.isOnboarded(saved)).toBe(true)
    })

    it('converts the Budget Target from display units to integer cents', async () => {
      const repo = makeFakeRepo()
      const service = new ProfileService(repo)

      await service.completeOnboarding({
        ...requiredOnly,
        monthlyBudgetTarget: 1500.5,
      })

      expect(repo.update).toHaveBeenCalledWith(
        expect.objectContaining({ monthlyBudgetTargetCents: 150050 }),
      )
    })

    it('rejects a missing currency and never hits the repo', async () => {
      const repo = makeFakeRepo()
      const service = new ProfileService(repo)

      await expect(
        service.completeOnboarding({
          budgetPeriodStartDay: 1,
          displayName: 'Alex',
        } as OnboardingInput),
      ).rejects.toThrow()
      expect(repo.update).not.toHaveBeenCalled()
    })

    it('rejects a Period start day outside 1–28', async () => {
      const repo = makeFakeRepo()
      const service = new ProfileService(repo)

      await expect(
        service.completeOnboarding({
          ...requiredOnly,
          budgetPeriodStartDay: 31,
        }),
      ).rejects.toThrow('Day must be between 1 and 28')
      expect(repo.update).not.toHaveBeenCalled()
    })

    it('completes without a display name and still marks the user onboarded', async () => {
      const repo = makeFakeRepo()
      const service = new ProfileService(repo)

      const saved = await service.completeOnboarding({
        currency: 'USD',
        budgetPeriodStartDay: 1,
      })

      expect(saved.displayName).toBeNull()
      expect(service.isOnboarded(saved)).toBe(true)
      expect(repo.update).toHaveBeenCalledWith(
        expect.objectContaining({
          displayName: null,
          onboardingCompletedAt: expect.any(String),
        }),
      )
    })
  })

  describe('updateProfile', () => {
    // An already-onboarded profile — Settings edits this, never an un-onboarded one.
    const onboardedProfile: UserProfile = {
      ...blankProfile,
      displayName: 'Alex',
      onboardingCompletedAt: '2026-06-13T12:00:00.000Z',
    }
    const onboardedRepo = () =>
      makeFakeRepo({
        getMine: vi.fn(async () => onboardedProfile),
        update: vi.fn(async (patch: ProfileUpdate) => ({
          ...onboardedProfile,
          ...patch,
        })),
      })

    it('persists edited fields and converts the Budget Target to cents', async () => {
      const repo = onboardedRepo()
      const service = new ProfileService(repo)

      await service.updateProfile({
        currency: 'EUR',
        budgetPeriodStartDay: 5,
        displayName: 'Alexandra',
        monthlyBudgetTarget: 1500.5,
      })

      expect(repo.update).toHaveBeenCalledWith({
        displayName: 'Alexandra',
        currency: 'EUR',
        budgetPeriodStartDay: 5,
        monthlyBudgetTargetCents: 150050,
        onboardingCompletedAt: '2026-06-13T12:00:00.000Z',
      })
    })

    it('preserves the onboarded marker rather than re-stamping it', async () => {
      const repo = onboardedRepo()
      const service = new ProfileService(repo)

      const saved = await service.updateProfile({
        currency: 'USD',
        budgetPeriodStartDay: 1,
        displayName: 'Alex',
      })

      expect(saved.onboardingCompletedAt).toBe('2026-06-13T12:00:00.000Z')
      expect(repo.update).toHaveBeenCalledWith(
        expect.objectContaining({
          onboardingCompletedAt: '2026-06-13T12:00:00.000Z',
        }),
      )
    })

    it('rejects invalid input and never hits update', async () => {
      const repo = onboardedRepo()
      const service = new ProfileService(repo)

      await expect(
        service.updateProfile({
          currency: 'USD',
          budgetPeriodStartDay: 31,
          displayName: 'Alex',
        }),
      ).rejects.toThrow('Day must be between 1 and 28')
      expect(repo.update).not.toHaveBeenCalled()
    })

    it('throws when no profile exists for the user', async () => {
      const repo = makeFakeRepo({
        getMine: vi.fn(async () => null),
      })
      const service = new ProfileService(repo)

      await expect(
        service.updateProfile({
          currency: 'USD',
          budgetPeriodStartDay: 1,
          displayName: 'Alex',
        }),
      ).rejects.toThrow('No profile to update')
      expect(repo.update).not.toHaveBeenCalled()
    })
  })

  describe('getProfile', () => {
    it('delegates to the repository', async () => {
      const repo = makeFakeRepo()
      const service = new ProfileService(repo)

      await expect(service.getProfile()).resolves.toEqual(blankProfile)
      expect(repo.getMine).toHaveBeenCalledWith()
    })
  })

  describe('setGoalEmails', () => {
    it('writes the switch and keeps every other field as saved', async () => {
      const saved: UserProfile = {
        ...blankProfile,
        displayName: 'Alex',
        currency: 'NZD',
        budgetPeriodStartDay: 20,
        monthlyBudgetTargetCents: 5000,
        onboardingCompletedAt: '2026-06-13T12:00:00.000Z',
      }
      const repo = makeFakeRepo({ getMine: vi.fn(async () => saved) })

      await new ProfileService(repo).setGoalEmails(true)

      expect(repo.update).toHaveBeenCalledWith({
        displayName: 'Alex',
        currency: 'NZD',
        budgetPeriodStartDay: 20,
        monthlyBudgetTargetCents: 5000,
        onboardingCompletedAt: '2026-06-13T12:00:00.000Z',
        goalEmailsEnabled: true,
      })
    })
  })
})
