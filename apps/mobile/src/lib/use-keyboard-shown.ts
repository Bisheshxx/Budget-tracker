import { useEffect, useState } from 'react'
import { Keyboard } from 'react-native'

/** Whether the on-screen keyboard is up. */
export function useKeyboardShown(): boolean {
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const subscriptions = [
      Keyboard.addListener('keyboardDidShow', () => setShown(true)),
      Keyboard.addListener('keyboardDidHide', () => setShown(false)),
    ]
    return () => subscriptions.forEach((s) => s.remove())
  }, [])
  return shown
}
