import { ScreenStack } from '@/shared/components/ScreenStack'

// The tab's first screen stays under one opened straight from a link.
export const unstable_settings = { anchor: 'index' }

export default function Layout() {
  return <ScreenStack />
}
