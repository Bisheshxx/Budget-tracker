import { describe, expect, it } from 'vitest'
import { releaseUrlProblem } from '../../scripts/release-env'

describe('releaseUrlProblem', () => {
  it('accepts an https URL', () => {
    expect(
      releaseUrlProblem('EXPO_PUBLIC_API_URL', 'https://api.example.com'),
    ).toBeNull()
  })

  it.each([undefined, ''])('rejects a missing value (%j)', (value) => {
    expect(releaseUrlProblem('EXPO_PUBLIC_API_URL', value)).toMatch(/not set/)
  })

  it('rejects something that is not a URL', () => {
    expect(releaseUrlProblem('EXPO_PUBLIC_API_URL', 'api.example.com')).toMatch(
      /not a valid URL/,
    )
  })

  it('rejects plain http, which release builds block', () => {
    expect(
      releaseUrlProblem('EXPO_PUBLIC_API_URL', 'http://192.168.1.20:5222'),
    ).toMatch(/https/)
  })
})
