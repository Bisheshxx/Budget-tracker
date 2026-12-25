import '../global.css'

import { AuthProvider } from '@budget/ledger/auth/auth-context'
import { ServicesProvider } from '@budget/ledger/services-context'
import { PortalHost } from '@rn-primitives/portal'
import { QueryClientProvider } from '@tanstack/react-query'
import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { useColorScheme } from 'nativewind'
import { oauthRedirectUrl, services } from '@/composition'
import { queryClient } from '@/lib/query-client'
import { themeColors } from '@/lib/theme'

export default function RootLayout() {
  const { colorScheme } = useColorScheme()
  const colors = themeColors(colorScheme)

  return (
    <QueryClientProvider client={queryClient}>
      <ServicesProvider services={services}>
        <AuthProvider oauthRedirectUrl={oauthRedirectUrl}>
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: colors.background },
            }}
          />
          <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
          <PortalHost />
        </AuthProvider>
      </ServicesProvider>
    </QueryClientProvider>
  )
}
