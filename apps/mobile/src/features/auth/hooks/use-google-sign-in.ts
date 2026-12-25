import { useAuth } from '@budget/ledger/auth/auth-context'
import * as Crypto from 'expo-crypto'
import { useCallback } from 'react'
import { authSession } from '@/composition'
import { createPkcePair, readCallback } from '@/features/auth/utils/pkce.util'

const pkceCrypto = {
  randomBytes: (count: number) => Crypto.getRandomBytesAsync(count),
  sha256: (data: Uint8Array<ArrayBuffer>) =>
    Crypto.digest(Crypto.CryptoDigestAlgorithm.SHA256, data),
}

/**
 * Google sign-in from the app (ADR 0017): open the API's Google page in an
 * auth session with a PKCE challenge, read the one-time code from the app
 * link it returns to, and redeem it with the verifier. Resolves `false` when
 * the user closes the page; throws when Google or the API refuses.
 */
export function useGoogleSignIn() {
  const { signInWithGoogle, exchangeOAuthCode } = useAuth()

  return useCallback(async (): Promise<boolean> => {
    const { verifier, challenge } = await createPkcePair(pkceCrypto)
    const result = authSession.nextResult()
    await signInWithGoogle({ codeChallenge: challenge })
    const url = await result
    if (!url) return false

    const { code, error } = readCallback(url)
    if (!code) {
      throw new Error(
        error === 'auth.external-login-failed'
          ? "Google sign-in didn't go through. If you made this account with email, confirm it first."
          : 'Google sign-in failed. Try again.',
      )
    }
    await exchangeOAuthCode(code, verifier)
    return true
  }, [signInWithGoogle, exchangeOAuthCode])
}
