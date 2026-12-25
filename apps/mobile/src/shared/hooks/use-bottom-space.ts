import { BottomTabBarHeightContext } from 'expo-router/js-tabs'
import { useContext } from 'react'

/** Kept clear above the tab bar, which itself leaves 24 under it. */
const SPARE = 24
const PLAIN_SPACE = 48
/** The floating button's size, and its distance from the tab bar. */
export const FAB_SIZE = 56
const FAB_GAP = 12

/** How far up the floating button sits: just over the tab bar. */
export function useFabBottom(): number {
  return (useContext(BottomTabBarHeightContext) ?? SPARE) + FAB_GAP
}

/**
 * The padding a scrolling screen needs at its end: enough to scroll clear of
 * the floating tab bar on the main tabs (and of the floating button, on a
 * screen with one), and a plain margin elsewhere.
 */
export function useBottomSpace({ fab = false } = {}): number {
  const tabBarHeight = useContext(BottomTabBarHeightContext)
  const base = tabBarHeight === undefined ? PLAIN_SPACE : tabBarHeight + SPARE
  return fab ? base + FAB_SIZE : base
}
