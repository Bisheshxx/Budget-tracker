import Svg, { Path } from 'react-native-svg'
import type { TokenName } from '@budget/tokens/palette'
import type { IconName } from '@/shared/constants/icon-paths.constant'
import { useThemeColors } from '@/lib/use-theme-colors'
import { ICON_PATHS } from '@/shared/constants/icon-paths.constant'

/** One of the design's icons, in a theme colour. Decorative: label the control. */
export function Icon({
  name,
  size = 20,
  tone = 'foreground',
  strokeWidth = 2,
}: {
  name: IconName
  size?: number
  tone?: TokenName
  strokeWidth?: number
}) {
  const colors = useThemeColors()
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <Path
        d={ICON_PATHS[name]}
        stroke={colors[tone]}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  )
}
