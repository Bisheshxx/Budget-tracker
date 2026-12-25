import { BottomTabBarHeightContext } from 'expo-router/js-tabs'
import { useContext } from 'react'

/** Kept clear above the tab bar, which itself leaves 24 under it. */
const SPARE = 24
const PLAIN_SPACE = 48

/**
 * The padding a scrolling screen needs at its end: enough to scroll clear of
 * the floating tab bar on the main tabs, and a plain margin elsewhere.
 */
export function useBottomSpace(): number {
  const tabBarHeight = useContext(BottomTabBarHeightContext)
  return tabBarHeight === undefined ? PLAIN_SPACE : tabBarHeight + SPARE
}
