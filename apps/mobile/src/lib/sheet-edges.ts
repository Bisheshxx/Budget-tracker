import { Platform } from 'react-native'
import type { Edge } from 'react-native-safe-area-context'

/**
 * The safe-area edges a sheet pads: iOS starts a page sheet below the status
 * bar already, Android draws it over the whole screen.
 */
export const SHEET_EDGES: Edge[] =
  Platform.OS === 'android' ? ['top', 'bottom'] : ['bottom']
