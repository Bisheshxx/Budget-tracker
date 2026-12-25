// PKCE (RFC 7636) for Google sign-in from the app (ADR 0017): a random
// verifier stays on the phone, its S256 challenge goes to the API with the
// sign-in, and only the verifier can redeem the code that comes back. The
// randomness and hashing come in as arguments (expo-crypto in the app).

const BASE64_ALPHABET =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'

/** Unpadded base64url (RFC 4648 § 5). */
export function base64Url(bytes: Uint8Array): string {
  let out = ''
  for (let i = 0; i < bytes.length; i += 3) {
    const n =
      (bytes[i] << 16) | ((bytes[i + 1] ?? 0) << 8) | (bytes[i + 2] ?? 0)
    const chars = Math.min(4, Math.ceil(((bytes.length - i) * 8) / 6))
    for (let c = 0; c < chars; c++) {
      out += BASE64_ALPHABET[(n >> (18 - 6 * c)) & 63]
    }
  }
  return out
}

export interface PkceCrypto {
  randomBytes: (count: number) => Promise<Uint8Array>
  sha256: (data: Uint8Array<ArrayBuffer>) => Promise<ArrayBuffer>
}

/** A 43-character verifier (32 random bytes) and its S256 challenge. */
export async function createPkcePair(crypto: PkceCrypto) {
  const verifier = base64Url(await crypto.randomBytes(32))
  const digest = await crypto.sha256(new TextEncoder().encode(verifier))
  return { verifier, challenge: base64Url(new Uint8Array(digest)) }
}

/**
 * The `code` or `error` the API's redirect put on the app link
 * (`budget://auth/callback?code=…` or `?error=…`).
 */
export function readCallback(url: string): {
  code: string | null
  error: string | null
} {
  const query = url.split('#')[0].split('?')[1] ?? ''
  const params = new Map<string, string>()
  for (const pair of query.split('&')) {
    if (!pair) continue
    const [key, value = ''] = pair.split('=')
    params.set(
      decodeURIComponent(key),
      decodeURIComponent(value.replace(/\+/g, ' ')),
    )
  }
  return {
    code: params.get('code') || null,
    error: params.get('error') || null,
  }
}
