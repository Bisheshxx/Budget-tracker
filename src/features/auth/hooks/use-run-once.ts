import { useEffect, useRef } from 'react'

// Run `effect` once per mounted component, even under React StrictMode, which
// mounts, unmounts and remounts in development (refs survive that). For
// single-use secrets such as the Google exchange code or an emailed confirm
// token: a second request with the same secret would fail.
export function useRunOnce(effect: () => void): void {
  const ran = useRef(false)
  const latest = useRef(effect)
  useEffect(() => {
    if (ran.current) return
    ran.current = true
    latest.current()
  }, [])
}
