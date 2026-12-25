import { describe, expect, it } from 'vitest'
import { releaseApiUrlProblem } from '../../scripts/release-env'

describe('releaseApiUrlProblem', () => {
  it('accepts an https URL', () => {
    expect(releaseApiUrlProblem('https://api.example.com')).toBeNull()
  })

  it.each([undefined, ''])('rejects a missing value (%j)', (value) => {
    expect(releaseApiUrlProblem(value)).toMatch(/not set/)
  })

  it('rejects something that is not a URL', () => {
    expect(releaseApiUrlProblem('api.example.com')).toMatch(/not a valid URL/)
  })

  it('rejects plain http, which release builds block', () => {
    expect(releaseApiUrlProblem('http://192.168.1.20:5222')).toMatch(/https/)
  })
})
