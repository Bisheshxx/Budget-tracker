import { Tabs } from 'expo-router/js-tabs'
import type { IconName } from '@/shared/constants/icon-paths.constant'
import { useThemeColors } from '@/lib/use-theme-colors'
import { FloatingTabBar } from '@/shared/components/FloatingTabBar'

const TABS: { name: string; title: string; icon: IconName }[] = [
  { name: '(home)', title: 'Home', icon: 'home' },
  { name: 'activity', title: 'Activity', icon: 'list' },
  { name: 'reports', title: 'Reports', icon: 'chart' },
  { name: 'goals', title: 'Goals', icon: 'target' },
  { name: 'settings', title: 'Settings', icon: 'user' },
]

const tabIcon = (route: string) =>
  TABS.find((tab) => tab.name === route)?.icon ?? 'home'

// The five main screens. Home and Settings are stacks of their own, so the
// tab bar stays under the screens they push.
export default function TabsLayout() {
  const colors = useThemeColors()
  return (
    <Tabs
      tabBar={(props) => <FloatingTabBar {...props} iconFor={tabIcon} />}
      screenOptions={{
        headerShown: false,
        popToTopOnBlur: true,
        sceneStyle: { backgroundColor: colors.background },
      }}
    >
      {TABS.map(({ name, title }) => (
        <Tabs.Screen key={name} name={name} options={{ title }} />
      ))}
    </Tabs>
  )
}
