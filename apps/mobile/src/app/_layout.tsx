import '../global.css'

import { AuthProvider, useAuth } from '@budget/ledger/auth/auth-context'
import { ServicesProvider } from '@budget/ledger/services-context'
import { PortalHost } from '@rn-primitives/portal'
import { QueryClientProvider } from '@tanstack/react-query'
import { Stack } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { StatusBar } from 'expo-status-bar'
import { useColorScheme } from 'nativewind'
import { useEffect } from 'react'
import { oauthRedirectUrl, services } from '@/composition'
import { applyStoredAppearance } from '@/lib/appearance'
import { queryClient } from '@/lib/query-client'
import { themeColors } from '@/lib/theme'

// Keep the splash screen up until the stored session has been resolved, so a
// signed-in user never sees the sign-in screen flash by.
void SplashScreen.preventAutoHideAsync()

// Before the first render, so the app never flashes the other scheme.
applyStoredAppearance(services.preferences)

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <ServicesProvider services={services}>
        <AuthProvider oauthRedirectUrl={oauthRedirectUrl}>
          <RootNavigator />
          <PortalHost />
        </AuthProvider>
      </ServicesProvider>
    </QueryClientProvider>
  )
}

// Signed out, only sign-in exists; signed in, only the app. Expo Router
// redirects between them when the session changes.
function RootNavigator() {
  const { session, loading } = useAuth()
  const { colorScheme } = useColorScheme()
  const colors = themeColors(colorScheme)

  useEffect(() => {
    if (!loading) void SplashScreen.hideAsync()
  }, [loading])

  if (loading) return null

  return (
    <>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Protected guard={!!session}>
          <Stack.Screen name="(app)" />
        </Stack.Protected>
        <Stack.Protected guard={!session}>
          <Stack.Screen name="sign-in" />
          <Stack.Screen name="sign-up" />
          <Stack.Screen name="forgot-password" />
        </Stack.Protected>
      </Stack>
      <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
    </>
  )
}
