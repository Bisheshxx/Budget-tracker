import { createHash, randomBytes } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import {
  base64Url,
  createPkcePair,
  readCallback,
} from '@/features/auth/utils/pkce.util'

const nodeCrypto = {
  randomBytes: async (count: number) => new Uint8Array(randomBytes(count)),
  sha256: async (data: Uint8Array<ArrayBuffer>) => {
    const hash = createHash('sha256').update(data).digest()
    return hash.buffer.slice(hash.byteOffset, hash.byteOffset + hash.length)
  },
}

describe('base64Url', () => {
  it('matches Node’s base64url for every padding length', () => {
    for (const length of [0, 1, 2, 3, 4, 5, 32]) {
      const bytes = new Uint8Array(randomBytes(length))
      expect(base64Url(bytes)).toBe(Buffer.from(bytes).toString('base64url'))
    }
  })
})

describe('createPkcePair', () => {
  it('makes a 43-char verifier and its S256 challenge', async () => {
    const { verifier, challenge } = await createPkcePair(nodeCrypto)
    expect(verifier).toMatch(/^[A-Za-z0-9_-]{43}$/)
    expect(challenge).toBe(
      createHash('sha256').update(verifier).digest('base64url'),
    )
  })

  it('reproduces the RFC 7636 appendix B example', async () => {
    const fixed = Uint8Array.from([
      116, 24, 223, 180, 151, 153, 224, 37, 79, 250, 96, 125, 216, 173, 187,
      186, 22, 212, 37, 77, 105, 214, 191, 240, 91, 88, 5, 88, 83, 132, 141,
      121,
    ])
    const pair = await createPkcePair({
      ...nodeCrypto,
      randomBytes: async () => fixed,
    })
    expect(pair).toEqual({
      verifier: 'dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk',
      challenge: 'E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM',
    })
  })
})

describe('readCallback', () => {
  it('reads the code from the app link', () => {
    expect(readCallback('budget://auth/callback?code=abc%2B1')).toEqual({
      code: 'abc+1',
      error: null,
    })
  })

  it('reads an error, and an Expo Go link', () => {
    expect(
      readCallback(
        'exp://192.168.1.2:8081/--/auth/callback?error=auth.external-login-failed',
      ),
    ).toEqual({ code: null, error: 'auth.external-login-failed' })
  })

  it('finds neither in a bare link', () => {
    expect(readCallback('budget://auth/callback')).toEqual({
      code: null,
      error: null,
    })
  })
})
