import { useThemeColors } from '@/lib/use-theme-colors'

/**
 * The design's shadows as styles: NativeWind's shadow classes can't draw two
 * layers, and React Native's `boxShadow` can.
 */
export function useShadows() {
  const colors = useThemeColors()
  return {
    card: {
      boxShadow: `0 1px 2px ${colors['card-shadow-near']}, 0 8px 24px ${colors['card-shadow-far']}`,
    },
    segment: { boxShadow: `0 1px 3px ${colors['segment-shadow']}` },
    floating: { boxShadow: `0 8px 30px ${colors['floating-shadow']}` },
  }
}
